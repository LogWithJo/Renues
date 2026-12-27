import type { AuthProvider } from '../config/auth';
import { env } from '../config/env';
import { supabase } from './supabase';

export async function getAuthenticatedUser() {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) {
    const unauthenticated = new Error('Unauthenticated');
    Object.assign(unauthenticated, { status: 401 });
    throw unauthenticated;
  }
  return data.user;
}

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

export async function signInAsRecruiter() {
  if (!supabase) throw new Error('Supabase is not configured');
  if (!env.VITE_RECRUITER_EMAIL || !env.VITE_RECRUITER_PASSWORD) {
    throw new Error('Recruiter credentials are not configured');
  }
  const { error } = await supabase.auth.signInWithPassword({
    email: env.VITE_RECRUITER_EMAIL,
    password: env.VITE_RECRUITER_PASSWORD,
  });
  if (error) throw error;
}

export async function signOut() {
  const result = await supabase?.auth.signOut();
  if (result?.error) throw result.error;
}
