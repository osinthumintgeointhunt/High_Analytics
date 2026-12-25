import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gfpyjjhwwkcwigxdymlp.supabase.co';
const KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdmcHlqamh3d2tjd2lneGR5bWxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3ODAxNzksImV4cCI6MjExMzM1NjE3OX0.QDuzcMuN0fYimPfU34F6rep4Xljp1LWOrZLCzjvoitQ';

// Schema is verified at runtime through RLS and per-call error handling;
// a hand-written Database generic adds no safety over `any` here.
/* eslint-disable @typescript-eslint/no-explicit-any */
let cached: SupabaseClient<any, 'public', any> | null = null;

export function getSupabase(): SupabaseClient<any, 'public', any> {
  if (!cached) {
    cached = createClient(URL, KEY);
  }
  return cached;
}
