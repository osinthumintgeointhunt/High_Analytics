/*
Admin user management edge function.

POST /functions/v1/admin-set-user-disabled
Body: { target: uuid, disabled: boolean }

- Verifies the caller's JWT and loads their profile.
- Only a profile with role='owner' may proceed (403 otherwise).
- Bans or unbans the target user in Supabase Auth via the service role key
  (ban_duration '876000h' = 100 years, effectively permanent), and mirrors the
  flag into profiles.is_disabled.
- The owner cannot disable themselves.
- Uses SUPABASE_SERVICE_ROLE_KEY server-side only; never exposed to the browser.
*/
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Требуется вход в аккаунт.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Verify the caller's token and load their profile server-side.
    const token = authHeader.slice('Bearer '.length);
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Сессия недействительна.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const callerId = userData.user.id;

    const { data: callerProfile, error: profErr } = await admin
      .from('profiles')
      .select('role')
      .eq('id', callerId)
      .maybeSingle();
    if (profErr || callerProfile?.role !== 'owner') {
      return new Response(JSON.stringify({ error: 'Доступ только для владельца платформы.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => null);
    const target = body?.target;
    const disabled = body?.disabled;
    if (typeof target !== 'string' || typeof disabled !== 'boolean') {
      return new Response(JSON.stringify({ error: 'Некорректный запрос.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (target === callerId) {
      return new Response(JSON.stringify({ error: 'Нельзя отключить собственный аккаунт.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const ban = disabled ? { ban_duration: '876000h' } : { ban_duration: 'none' };
    const { error: banErr } = await admin.auth.admin.updateUserById(target, ban);
    if (banErr) {
      return new Response(JSON.stringify({ error: 'Не удалось изменить статус аккаунта: ' + banErr.message }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { error: updErr } = await admin
      .from('profiles')
      .update({ is_disabled: disabled })
      .eq('id', target);
    if (updErr) {
      return new Response(JSON.stringify({ error: 'Аккаунт заблокирован, но флаг в базе не обновлён: ' + updErr.message }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, disabled }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Внутренняя ошибка: ' + (e instanceof Error ? e.message : 'неизвестная') }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
