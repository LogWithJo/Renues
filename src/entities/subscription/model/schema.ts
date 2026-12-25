import { z } from 'zod';
export const subscriptionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1),
  price: z.coerce.number().min(0),
  currency: z.enum(['EGP', 'USD']),
  billing_interval: z.enum(['monthly', 'annual']),
  billing_day: z.coerce.number().int().min(1).max(31),
  status: z.enum(['active', 'paused', 'canceled']),
  start_date: z.string().min(1),
  icon_preset: z.string().min(1),
  notes: z.string().max(500).nullable().optional(),
});
export type SubscriptionFormValues = z.infer<typeof subscriptionSchema>;
