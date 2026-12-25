import { createFileRoute } from '@tanstack/react-router'; import { SubscriptionDetailPage } from '@/pages/subscription-detail/ui/subscription-detail-page';
export const Route = createFileRoute('/_authenticated/subscriptions/$id')({ component: SubscriptionDetailPage });
