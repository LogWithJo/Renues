import { createFileRoute, redirect } from '@tanstack/react-router';
import { getSession } from '@/shared/api/auth';

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    throw redirect({ to: (await getSession()) ? '/dashboard' : '/login' });
  },
});
