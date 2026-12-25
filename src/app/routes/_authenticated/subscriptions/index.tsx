import { createFileRoute } from '@tanstack/react-router';
import { SubscriptionsPage } from '@/pages/subscriptions/ui/subscriptions-page';
export const Route = createFileRoute('/_authenticated/subscriptions/')({ component: SubscriptionsPage });
