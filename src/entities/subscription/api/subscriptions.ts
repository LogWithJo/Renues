import { supabase } from '@/shared/api/supabase';
import type {
  Subscription,
  SubscriptionInsert,
  SubscriptionUpdate,
} from '@/shared/api/database.types';
import { getAuthenticatedUser } from '@/shared/api/auth';
const unavailable = () => {
  throw new Error('Supabase is not configured');
};
export async function listSubscriptions() {
  if (!supabase) return [] as Subscription[];
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .order('billing_day');
  if (error) throw error;
  return data as Subscription[];
}
export async function createSubscription(
  input: Omit<SubscriptionInsert, 'user_id'>,
) {
  if (!supabase) return unavailable();
  const user = await getAuthenticatedUser();
  const { data, error } = await supabase
    .from('subscriptions')
    .insert({ ...input, user_id: user.id })
    .select()
    .single();
  if (error) throw error;
  return data as Subscription;
}
export async function updateSubscription(
  id: string,
  input: SubscriptionUpdate,
) {
  if (!supabase) return unavailable();
  const { data, error } = await supabase
    .from('subscriptions')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Subscription;
}
export async function deleteSubscription(id: string) {
  if (!supabase) return unavailable();
  const { error } = await supabase.from('subscriptions').delete().eq('id', id);
  if (error) throw error;
}
