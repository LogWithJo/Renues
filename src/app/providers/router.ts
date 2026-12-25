import { createRouter } from '@tanstack/react-router';
import { routeTree } from '../routeTree.gen';
import { supabase } from '@/shared/api/supabase';
import { queryClient } from './query-client';

import {
  ErrorState,
  NotFoundState,
  PendingState,
} from '@/shared/ui/route-states';

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPendingComponent: PendingState,
  defaultErrorComponent: ErrorState,
  defaultNotFoundComponent: NotFoundState,
});

let sessionLossRedirecting = false;

supabase?.auth.onAuthStateChange((event) => {
  if (event !== 'SIGNED_OUT') return;

  const currentPath = router.state.location.href;
  const wasAuthenticated = router.state.matches.some(
    (match) => match.routeId === '/_authenticated',
  );
  void queryClient.cancelQueries();
  queryClient.clear();

  if (wasAuthenticated && !sessionLossRedirecting) {
    sessionLossRedirecting = true;
    void router
      .navigate({
        href: `/login?redirect=${encodeURIComponent(currentPath)}`,
      })
      .finally(() => {
        sessionLossRedirecting = false;
      });
    return;
  }

  void router.invalidate();
});
