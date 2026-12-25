import i18n from '@/shared/config/i18n';
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { normalizeError, reportError } from '@/shared/lib/errors';

function notify(error: unknown, query?: { state: { data: unknown } }) {
  const normalized = reportError(error);
  toast.error(i18n.t(normalized.messageKey), {
    id: query?.state.data === undefined ? 'global-error-initial' : 'global-error',
  });
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => notify(error, query),
  }),
  mutationCache: new MutationCache({ onError: (error) => notify(error) }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) =>
        normalizeError(error).retryable && failureCount < 2,
    },
  },
});
