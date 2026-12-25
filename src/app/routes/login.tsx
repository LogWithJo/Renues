import { createFileRoute, redirect } from '@tanstack/react-router';
import { getSession } from '@/shared/api/auth';
import { LoginPage } from '@/pages/login/ui/login-page';
import { z } from 'zod';

const searchSchema = z.object({
  redirect: z
    .string()
    .regex(/^\/(?![/\\])[\w\-./?=&%#]*$/)
    .optional(),
});

export const Route = createFileRoute('/login')({
  validateSearch: (search) => searchSchema.parse(search),
  beforeLoad: async ({ search }) => {
    if (await getSession()) {
      throw redirect({ href: search.redirect ?? '/dashboard' });
    }
  },
  component: LoginPage,
});
