'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabase } from './client';
import type { Profile } from '../types';

type AuthState = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  disabled: boolean;
  refresh: () => Promise<void>;
};

const AuthCtx = createContext<AuthState>({
  user: null,
  profile: null,
  loading: true,
  disabled: false,
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [disabled, setDisabled] = useState(false);

  const load = async (u: User | null) => {
    if (!u) {
      setProfile(null);
      return;
    }
    const supabase = getSupabase();
    const { data } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle();
    if (!data) {
      await supabase.from('profiles').insert({ id: u.id, display_name: u.email ?? '' });
      const { data: created } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', u.id)
        .maybeSingle();
      setProfile(created ?? null);
      setDisabled(created?.is_disabled ?? false);
    } else {
      setProfile(data);
      setDisabled(data.is_disabled);
    }
  };

  const refresh = async () => {
    const supabase = getSupabase();
    const { data } = await supabase.auth.getUser();
    setUser(data.user ?? null);
    await load(data.user ?? null);
  };

  useEffect(() => {
    const supabase = getSupabase();
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      load(data.session?.user ?? null).finally(() => setLoading(false));
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      (async () => {
        setUser(session?.user ?? null);
        if (event === 'SIGNED_OUT') {
          setProfile(null);
          setDisabled(false);
        } else if (event === 'USER_UPDATED') {
          setDisabled(false);
        } else await load(session?.user ?? null);
      })();
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // A disabled account is signed out on load and on every session event.
  useEffect(() => {
    if (!loading && user && disabled) {
      setProfile(null);
      getSupabase().auth.signOut();
    }
  }, [loading, user, disabled]);

  return <AuthCtx.Provider value={{ user, profile, loading, disabled, refresh }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
