import { z } from 'zod';
const envSchema = z
  .object({
    VITE_SUPABASE_URL: z.union([z.string().url(), z.literal('')]).default(''),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().default(''),
  })
  .superRefine((value, context) => {
    if (
      Boolean(value.VITE_SUPABASE_URL) !==
      Boolean(value.VITE_SUPABASE_PUBLISHABLE_KEY)
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Set both Supabase environment variables or leave both empty.',
      });
    }
  });

export const env = envSchema.parse(import.meta.env);
