import type { AuthProvider } from '../config/auth';
import { supabase } from './supabase';

export async function getSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function signInWith(
  provider: AuthProvider,
  redirect = '/dashboard',
) {
  if (!supabase) throw new Error('Supabase is not configured');
  const url = new URL('/login', window.location.origin);
  url.searchParams.set('redirect', redirect);
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: url.href },
  });
  if (error) throw error;
}

export async function signOut() {
  const result = await supabase?.auth.signOut();
  if (result?.error) throw result.error;
}
