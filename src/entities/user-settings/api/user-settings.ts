import { supabase } from '@/shared/api/supabase';
import type { UserSettings, UserSettingsUpdate } from '@/shared/api/database.types';
import { getAuthenticatedUser } from '@/shared/api/auth';
export async function getUserSettings() { if (!supabase) return null; const user = await getAuthenticatedUser(); const { data, error } = await supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle(); if (error) throw error; return data as UserSettings | null; }
export async function saveUserSettings(input: UserSettingsUpdate) { if (!supabase) throw new Error('Supabase is not configured'); const user = await getAuthenticatedUser(); const row = { user_id: user.id, monthly_reset_day: input.monthly_reset_day ?? 1, display_currency: input.display_currency ?? 'EGP', usd_to_egp_rate: input.usd_to_egp_rate ?? 50 }; const { data, error } = await supabase.from('user_settings').upsert(row).select().single(); if (error) throw error; return data as UserSettings; }
