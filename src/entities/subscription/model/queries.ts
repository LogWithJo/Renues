import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSubscription,
  deleteSubscription,
  listSubscriptions,
  updateSubscription,
} from '../api/subscriptions';
export const subscriptionsQueryKey = ['subscriptions'] as const;
export function useSubscriptions() {
  return useQuery({
    queryKey: subscriptionsQueryKey,
    queryFn: listSubscriptions,
  });
}
export function useSubscriptionMutation() {
  const client = useQueryClient();
  const invalidate = () =>
    client.invalidateQueries({ queryKey: subscriptionsQueryKey });
  return {
    create: useMutation({
      mutationFn: createSubscription,
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({
        id,
        input,
      }: {
        id: string;
        input: Parameters<typeof updateSubscription>[1];
      }) => updateSubscription(id, input),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: deleteSubscription,
      onSuccess: invalidate,
    }),
  };
}
