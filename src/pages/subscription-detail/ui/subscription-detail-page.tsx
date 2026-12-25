import {
  ArrowLeft,
  CalendarDays,
  Film,
  Link as LinkIcon,
  Music,
  Pencil,
  Pause,
  Play,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  lifetimeCost,
  monthlyCost,
  nextPayment,
} from '@/entities/subscription/lib/math';
import {
  useSubscriptionMutation,
  useSubscriptions,
} from '@/entities/subscription/model/queries';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
const money = (value: number) =>
  new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
const iconFor = (name: string) =>
  /spotify/i.test(name) ? Music : /netflix/i.test(name) ? Film : LinkIcon;
const iconClassFor = (name: string) =>
  /spotify/i.test(name)
    ? 'bg-primary/10 text-primary'
    : /netflix/i.test(name)
      ? 'bg-destructive/10 text-destructive'
      : 'bg-secondary text-muted-foreground';
const daysBetween = (from: Date, to: Date) =>
  Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 86_400_000));
const ordinal = (day: number) => day === 1 ? '1st' : day === 2 ? '2nd' : day === 3 ? '3rd' : `${day}th`;
export function SubscriptionDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams({ from: '/_authenticated/subscriptions/$id' });
  const { data = [], isLoading } = useSubscriptions();
  const { remove, update } = useSubscriptionMutation();
  const item = data.find((subscription) => subscription.id === id);
  if (isLoading)
    return (
      <main className="mx-auto max-w-4xl p-6">
        <p>{t('states.loading')}</p>
      </main>
    );
  if (!item)
    return (
      <main className="mx-auto max-w-4xl p-6">
        <p>{t('errors.notFound')}</p>
      </main>
    );
  const Icon = iconFor(item.name);
  const payment = nextPayment(item);
  const today = new Date();
  const monthly = monthlyCost(item.amount, item.billing_interval);
  const toggleStatus = item.status === 'paused' ? 'active' : 'paused';
  const humanDate = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const editSubscription = () => { const amount = window.prompt(t('subscriptions.amount'), String(item.amount)); const category = window.prompt(t('subscriptions.categoryLabel'), item.category); const billingDay = window.prompt(t('subscriptions.billingDayLabel'), String(item.billing_day)); if (amount === null || category === null || billingDay === null) return; void update.mutateAsync({ id: item.id, input: { amount: Number(amount), category: category.trim() || item.category, billing_day: Number(billingDay) } }); };
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-6 text-start lg:px-8">
      <Button className="self-start" variant="ghost" render={<Link to="/subscriptions" />}>
        <ArrowLeft data-icon="inline-start" />
        {t('subscriptions.back')}
      </Button>
      <Card className="rounded-xl border-border/70">
        <CardContent className="flex flex-wrap items-center justify-between gap-5 pt-6">
          <div className="flex items-center gap-4">
            <span
              className={`flex size-14 items-center justify-center rounded-xl ${/supabase/i.test(item.name) ? 'bg-primary/10 text-primary' : iconClassFor(item.name)}`}
            >
              <Icon />
            </span>
            <div>
              <h1 className="text-3xl font-semibold capitalize">{item.name}</h1>
              <Badge variant="secondary" className="mt-1 text-[11px] text-muted-foreground">{item.category}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="border border-primary/20 bg-primary/15 text-primary">
              {t(`subscriptions.status.${item.status}`)}
            </Badge>
            <Button
              variant="outline"
              onClick={() =>
                void update.mutateAsync({
                  id: item.id,
                  input: { status: toggleStatus },
                })
              }
            >
              {item.status === 'paused' ? (
                <Play data-icon="inline-start" />
              ) : (
                <Pause data-icon="inline-start" />
              )}
              {item.status === 'paused'
                ? t('subscriptions.resume')
                : t('subscriptions.pause')}
            </Button>
            <Button variant="outline" onClick={editSubscription}>
              <Pencil data-icon="inline-start" />
              {t('subscriptions.edit')}
            </Button>
            <Button
              variant="outline"
              className="border-destructive/20 text-destructive hover:bg-destructive/10"
              onClick={() => {
                if (window.confirm(t('subscriptions.confirmDelete')))
                  void remove
                    .mutateAsync(item.id)
                    .then(() => void navigate({ to: '/subscriptions' }));
              }}
            >
              <Trash2 data-icon="inline-start" />
              {t('subscriptions.delete')}
            </Button>
          </div>
        </CardContent>
      </Card>
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-xl border-border/70">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t('dashboard.monthlySpend')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">
              {item.currency} {money(monthly)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t(`subscriptions.interval.${item.billing_interval}`)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-xl border-border/70">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t('subscriptions.lifetime')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">
              {item.currency} {money(lifetimeCost(item))}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t('subscriptions.started')}: {humanDate(item.start_date)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-xl border-border/70">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t('subscriptions.next')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="flex items-center gap-2 text-2xl font-semibold">
              <CalendarDays />
              {humanDate(payment.toISOString().slice(0, 10))}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t('dashboard.inDays', { days: daysBetween(today, payment) })}
            </p>
          </CardContent>
        </Card>
      </section>
      <Card className="rounded-xl border-border/70">
        <CardHeader>
        <CardTitle>{t('subscriptions.billingDetails')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">
              {t('subscriptions.billingCycle')}
            </p>
            <p className="font-medium tabular-nums">
              {t(`subscriptions.interval.${item.billing_interval}`)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              {t('subscriptions.currency')}
            </p>
            <p className="font-medium">{item.currency}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              {t('subscriptions.started')}
            </p>
            <p className="font-medium">{humanDate(item.start_date)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('subscriptions.billingDayLabel')}</p>
            <p className="font-medium">{t('subscriptions.billingDay', { day: `${ordinal(item.billing_day)} of every month` })}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('subscriptions.next')}</p>
            <p className="font-medium">{humanDate(payment.toISOString().slice(0, 10))}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('subscriptions.status.active')}</p>
            <p className="font-medium">{t(`subscriptions.status.${item.status}`)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('subscriptions.categoryLabel')}</p>
            <p className="font-medium">{item.category}</p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
