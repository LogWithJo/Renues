import { Link } from '@tanstack/react-router';
import { ArrowUpRight, CalendarDays, CreditCard, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cycleWindow, monthlyCost, nextPayment } from '@/entities/subscription/lib/math';
import { useSubscriptions } from '@/entities/subscription/model/queries';
import { useUserSettings } from '@/entities/user-settings/model/queries';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

const formatDate = (date: Date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const daysBetween = (from: Date, to: Date) => Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 86_400_000));

export function DashboardPage() {
  const { t } = useTranslation();
  const { data = [], isLoading } = useSubscriptions();
  const { data: settings } = useUserSettings();
  const today = new Date();
  const active = data.filter((subscription) => subscription.status === 'active');
  const paused = data.filter((subscription) => subscription.status === 'paused').length;
  const canceled = data.filter((subscription) => subscription.status === 'canceled').length;
  const monthly = active.reduce((sum, subscription) => sum + monthlyCost(subscription.amount, subscription.billing_interval), 0);
  const annualized = monthly * 12;
  const upcoming = [...active].sort((a, b) => nextPayment(a).getTime() - nextPayment(b).getTime()).slice(0, 6);
  const next = upcoming[0] ? nextPayment(upcoming[0]) : null;
  const resetDay = settings?.monthly_reset_day ?? 1;
  const cycle = cycleWindow(resetDay, today);
  const cycleEnd = new Date(cycle.end);
  cycleEnd.setMonth(cycleEnd.getMonth() + 1);
  cycleEnd.setDate(cycleEnd.getDate() - 1);
  const cycleTotalDays = Math.max(1, daysBetween(cycle.start, cycleEnd));
  const cycleElapsed = Math.min(cycleTotalDays, Math.max(0, daysBetween(cycle.start, today)));
  const cyclePercent = Math.round((cycleElapsed / cycleTotalDays) * 100);
  const categories = Object.entries(active.reduce<Record<string, { amount: number; count: number }>>((result, subscription) => { const current = result[subscription.category] ?? { amount: 0, count: 0 }; return { ...result, [subscription.category]: { amount: current.amount + monthlyCost(subscription.amount, subscription.billing_interval), count: current.count + 1 } }; }, {}));

  return <main className="mx-auto flex max-w-6xl flex-col gap-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-2xl font-semibold">{t('dashboard.title')}</h1><p className="text-muted-foreground">{t('dashboard.subtitle')}</p></div>
      <div className="flex items-center gap-2"><Badge variant="secondary"><CalendarDays data-icon="inline-start" />{t('dashboard.cycle')}: {formatDate(cycle.start)} - {formatDate(cycleEnd)}</Badge><Button render={<Link to="/subscriptions" />}><Plus data-icon="inline-start" />{t('subscriptions.add')}</Button></div>
    </header>
    {isLoading ? <p>{t('states.loading')}</p> : <>
      <section className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t('dashboard.monthlySpend')}</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold tracking-tight">EGP {monthly.toFixed(2)}</p><p className="mt-2 text-sm text-muted-foreground">{next ? `${t('dashboard.next')}: EGP ${monthlyCost(upcoming[0].amount, upcoming[0].billing_interval).toFixed(0)} ${t('dashboard.inDays', { days: daysBetween(today, next) })}` : t('dashboard.noUpcoming')}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t('dashboard.active')}</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold tracking-tight">{active.length} <span className="text-base font-medium text-muted-foreground">{t('dashboard.activeLabel')}</span></p><p className="mt-2 text-sm text-muted-foreground">{paused} {t('dashboard.paused')} · {canceled} {t('dashboard.canceled')}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{t('dashboard.annualized')} <ArrowUpRight /></CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold tracking-tight">EGP {annualized.toFixed(2)}</p><p className="mt-2 text-sm text-muted-foreground">{t('dashboard.estimatedYearly')}</p></CardContent></Card>
      </section>
      <section className="grid items-stretch gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col gap-4">
          <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{t('dashboard.cycleProgress')}</CardTitle><Badge variant="secondary">{cyclePercent}% {t('dashboard.done')}</Badge></CardHeader><CardContent><div className="h-2 rounded-full bg-secondary"><div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${cyclePercent}%` }} /></div><div className="mt-3 flex justify-between text-sm text-muted-foreground"><span>{formatDate(cycle.start)}</span><span>{t('dashboard.daysLeft', { days: daysBetween(today, cycleEnd) })}</span><span>{formatDate(cycleEnd)}</span></div><div className="mt-4 flex items-center justify-between border-t pt-4 text-sm"><span className="text-muted-foreground">{t('dashboard.resetDay', { day: resetDay })}</span><Link className="font-medium text-primary hover:underline" to="/settings">{t('dashboard.change')}</Link></div></CardContent></Card>
          <Card className="flex-1"><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{t('dashboard.categoryBreakdown')}</CardTitle><span className="text-sm text-muted-foreground">{t('dashboard.total')}: EGP {monthly.toFixed(2)}</span></CardHeader><CardContent className="flex flex-col gap-4">{categories.length ? categories.map(([name, details]) => <div key={name}><div className="flex items-center justify-between text-sm"><span className="font-medium">{name}</span><span className="text-muted-foreground">{monthly ? ((details.amount / monthly) * 100).toFixed(0) : 0}%</span></div><div className="mt-2 h-2 rounded-full bg-secondary"><div className="h-2 rounded-full bg-primary" style={{ width: `${monthly ? (details.amount / monthly) * 100 : 0}%` }} /></div><div className="mt-1 text-xs text-muted-foreground">{details.count} {t('dashboard.subscriptionsCount')} · EGP {details.amount.toFixed(2)}</div></div>) : <p className="text-sm text-muted-foreground">{t('subscriptions.empty')}</p>}{categories.length === 1 && categories[0][0] === 'Other' && <p className="text-sm text-muted-foreground">{t('dashboard.assignCategories')}</p>}</CardContent></Card>
        </div>
        <Card className="flex flex-col"><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{t('dashboard.upcoming')}</CardTitle><Link className="text-sm font-medium text-primary hover:underline" to="/subscriptions">{t('dashboard.viewAll')} →</Link></CardHeader><CardContent className="flex flex-1 flex-col gap-1">{upcoming.length ? upcoming.map((subscription) => { const payment = nextPayment(subscription); return <div key={subscription.id} className="flex items-center gap-3 border-b py-4 last:border-0"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary"><CreditCard /></span><div className="min-w-0 flex-1"><p className="truncate font-medium capitalize">{subscription.name}</p><p className="text-sm text-muted-foreground">{formatDate(payment)} · {t('dashboard.inDays', { days: daysBetween(today, payment) })}</p></div><p className="shrink-0 text-sm font-medium">{subscription.currency} {subscription.amount.toFixed(2)}</p></div>; }) : <p className="py-8 text-sm text-muted-foreground">{t('dashboard.noUpcoming')}</p>}</CardContent></Card>
      </section>
    </>}
  </main>;
}
