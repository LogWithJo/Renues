import { createFileRoute, redirect } from '@tanstack/react-router';
import { getSession } from '@/shared/api/auth';
import { LandingPage } from '@/pages/landing/ui/landing-page';

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    if (await getSession()) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: LandingPage,
});
