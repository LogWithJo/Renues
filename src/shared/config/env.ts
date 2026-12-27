import { z } from 'zod';
const envSchema = z
  .object({
    VITE_SUPABASE_URL: z.union([z.string().url(), z.literal('')]).default(''),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().default(''),
    VITE_RECRUITER_EMAIL: z
      .union([z.string().email(), z.literal('')])
      .default(''),
    VITE_RECRUITER_PASSWORD: z
      .union([z.string().min(6), z.literal('')])
      .default(''),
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
    if (
      Boolean(value.VITE_RECRUITER_EMAIL) !==
      Boolean(value.VITE_RECRUITER_PASSWORD)
    ) {
      context.addIssue({
        code: 'custom',
        message:
          'Set both recruiter environment variables or leave both empty.',
      });
    }
  });

export const env = envSchema.parse(import.meta.env);
