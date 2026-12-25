import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { getSession } from '@/shared/api/auth';
import { AppLayout } from '@/widgets/app-layout/ui/app-layout';

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    if (!(await getSession())) {
      throw redirect({
        href: `/login?redirect=${encodeURIComponent(location.href)}`,
      });
    }
  },
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});
