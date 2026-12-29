import { ArrowUpRight, Film, Link as LinkIcon, Music } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  convertCurrency,
  cycleWindow,
  monthlyCost,
  nextPayment,
} from '@/entities/subscription/lib/math';
import { useSubscriptions } from '@/entities/subscription/model/queries';
import { useUserSettings } from '@/entities/user-settings/model/queries';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
const formatDate = (date: Date) =>
  date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const money = (value: number) =>
  new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
const daysBetween = (from: Date, to: Date) =>
  Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 86_400_000));
function CategoryDonut({
  categories,
  total,
  label,
  currency,
}: {
  categories: [string, { amount: number; count: number }][];
  total: number;
  label: string;
  currency: string;
}) {
  const segments = categories.reduce<{ value: number; start: number }[]>(
    (result, [, details]) => {
      const previous = result.at(-1);
      return [
        ...result,
        {
          value: total ? (details.amount / total) * 100 : 0,
          start: (previous?.start ?? 0) + (previous?.value ?? 0),
        },
      ];
    },
    [],
  );
  const gradient = segments.length
    ? segments
        .map(
          (segment, index) =>
            `var(--chart-${((index + 1) % 5) + 1}) ${segment.start}% ${segment.start + segment.value}%`,
        )
        .join(', ')
    : 'var(--muted) 0% 100%';
  return (
    <div
      className="relative flex h-44 w-44 shrink-0 items-center justify-center rounded-full"
      style={{ background: `conic-gradient(${gradient})` }}
    >
      <div className="flex size-32 flex-col items-center justify-center rounded-full bg-card text-center">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-lg font-semibold">
          {currency} {money(total)}
        </span>
      </div>
    </div>
  );
}
export function DashboardPage() {
  const { t } = useTranslation();
  const { data = [], isLoading } = useSubscriptions();
  const { data: settings } = useUserSettings();
  const today = new Date();
  const displayCurrency = settings?.display_currency ?? 'EGP';
  const exchangeRate = settings?.usd_to_egp_rate ?? 50;
  const convertedMonthlyCost = (subscription: (typeof data)[number]) =>
    convertCurrency(
      monthlyCost(subscription.amount, subscription.billing_interval),
      subscription.currency,
      displayCurrency,
      exchangeRate,
    );
  const active = data.filter((s) => s.status === 'active');
  const paused = data.filter((s) => s.status === 'paused').length;
  const canceled = data.filter((s) => s.status === 'canceled').length;
  const monthlySpend = active.reduce(
    (sum, subscription) => sum + convertedMonthlyCost(subscription),
    0,
  );
  const annualized = monthlySpend * 12;
  const resetDay = settings?.monthly_reset_day ?? 1;
  const cycle = cycleWindow(resetDay, today);
  const upcoming = [...active]
    .sort((a, b) => nextPayment(a).getTime() - nextPayment(b).getTime())
    .slice(0, 6);
  const firstPayment = upcoming[0] ? nextPayment(upcoming[0]) : null;
  const nextDue = firstPayment
    ? active
        .filter((s) => nextPayment(s).getTime() === firstPayment.getTime())
        .reduce(
          (sum, s) =>
            sum +
            convertCurrency(
              s.amount,
              s.currency,
              displayCurrency,
              exchangeRate,
            ),
          0,
        )
    : 0;
  const totalNextSevenDays = active
    .filter((s) => daysBetween(today, nextPayment(s)) <= 7)
    .reduce(
      (sum, s) =>
        sum +
        convertCurrency(s.amount, s.currency, displayCurrency, exchangeRate),
      0,
    );
  const cycleTotalDays = Math.max(1, daysBetween(cycle.start, cycle.end));
  const cyclePercent = Math.round(
    (Math.min(cycleTotalDays, daysBetween(cycle.start, today)) /
      cycleTotalDays) *
      100,
  );
  const categories = Object.entries(
    active.reduce<Record<string, { amount: number; count: number }>>(
      (result, s) => {
        const current = result[s.category] ?? { amount: 0, count: 0 };
        return {
          ...result,
          [s.category]: {
            amount: current.amount + convertedMonthlyCost(s),
            count: current.count + 1,
          },
        };
      },
      {},
    ),
  );
  const highest = [...active].sort(
    (a, b) => convertedMonthlyCost(b) - convertedMonthlyCost(a),
  )[0];
  const highestShare =
    highest && monthlySpend
      ? ((convertedMonthlyCost(highest) / monthlySpend) * 100).toFixed(0)
      : '0';
  const paymentIcon = (name: string) =>
    /spotify/i.test(name) ? Music : /netflix/i.test(name) ? Film : LinkIcon;
  const paymentIconClass = (name: string) =>
    /spotify/i.test(name)
      ? 'bg-(--chart-2)/10 text-(--chart-2)'
      : /netflix/i.test(name)
        ? 'bg-destructive/10 text-destructive'
        : 'bg-secondary text-muted-foreground';
  return (
    <main className="mx-auto flex w-full max-w-full min-w-0 flex-col gap-6 overflow-x-hidden px-4 py-6 lg:max-w-7xl lg:px-8">
      {isLoading ? (
        <p>{t('states.loading')}</p>
      ) : (
        <>
          <section className="grid w-full max-w-full min-w-0 grid-cols-2 gap-3 lg:grid-cols-3">
            <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)] col-span-2 w-full max-w-full min-w-0 rounded-xl border-primary/20 bg-primary/[0.03] lg:col-span-1">
              <CardHeader className="flex flex-row items-start justify-between">
                <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('dashboard.monthlySpend')}
                </CardTitle>
                <span className="text-muted-foreground">{displayCurrency}</span>
              </CardHeader>
              <CardContent>
                <p className="truncate text-lg font-semibold tracking-tight tabular-nums sm:text-3xl">
                  {displayCurrency} {money(monthlySpend)}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {firstPayment
                    ? `${t('dashboard.next')}: ${displayCurrency} ${money(nextDue)} ${t('dashboard.inDays', { days: daysBetween(today, firstPayment) })}`
                    : t('dashboard.noUpcoming')}
                </p>
              </CardContent>
            </Card>
            <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)] col-span-1 w-full max-w-full min-w-0 rounded-xl border-border/70">
              <CardHeader className="flex flex-row items-start justify-between">
                <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('dashboard.active')}
                </CardTitle>
                <span className="text-muted-foreground">#</span>
              </CardHeader>
              <CardContent>
                <p className="truncate text-lg font-semibold tracking-tight tabular-nums sm:text-3xl">
                  {active.length}{' '}
                  <span className="text-base font-medium text-muted-foreground">
                    {t('dashboard.activeLabel')}
                  </span>
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {paused} {t('dashboard.paused')} · {canceled}{' '}
                  {t('dashboard.canceled')}
                </p>
              </CardContent>
            </Card>
            <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)] col-span-1 w-full max-w-full min-w-0 rounded-xl border-border/70">
              <CardHeader className="flex flex-row items-start justify-between">
                <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('dashboard.annualized')}
                </CardTitle>
                <ArrowUpRight className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="truncate text-lg font-semibold tracking-tight tabular-nums sm:text-3xl">
                  {displayCurrency} {money(annualized)}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t('dashboard.estimatedYearly')}
                </p>
              </CardContent>
            </Card>
          </section>
          <section className="grid w-full max-w-full min-w-0 items-stretch gap-4 lg:grid-cols-[3fr_2fr]">
            <div className="flex flex-col gap-4">
              <Card className="w-full max-w-full min-w-0 rounded-xl border-border/70">
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{t('dashboard.cycleProgress')}</CardTitle>
                  <Badge variant="secondary">
                    {cyclePercent}% {t('dashboard.done')} ·{' '}
                    {t('dashboard.daysLeft', {
                      days: daysBetween(today, cycle.end),
                    })}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="relative h-2.5 max-w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-2.5 rounded-full bg-(--chart-2) transition-all"
                      style={{ width: `${cyclePercent}%` }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--chart-2) shadow-[0_0_10px_var(--chart-2)] ring-2 ring-background"
                      style={{ left: `${cyclePercent}%` }}
                    />
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                    <span>{formatDate(cycle.start)}</span>
                    <span className="text-(--chart-2)">
                      {t('dashboard.today')} · {formatDate(today)}
                    </span>
                    <span>{formatDate(cycle.end)}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t pt-4 text-xs">
                    <span className="text-muted-foreground">
                      {t('dashboard.resetDay', { day: resetDay })}
                    </span>
                    <Link
                      className="font-medium text-primary hover:underline"
                      to="/settings"
                    >
                      {t('dashboard.change')}
                    </Link>
                  </div>
                </CardContent>
              </Card>
              <Card className="w-full max-w-full min-w-0 rounded-xl border-border/70">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>{t('dashboard.categoryBreakdown')}</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-6">
                  <CategoryDonut
                    categories={categories}
                    total={monthlySpend}
                    label={t('dashboard.total')}
                    currency={displayCurrency}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-3">
                    {categories.length ? (
                      categories.map(([name, details], index) => (
                        <div
                          key={name}
                          className="flex items-center gap-3 text-sm"
                        >
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: `var(--chart-${((index + 1) % 5) + 1})`,
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex justify-between">
                              <span className="font-medium">{name}</span>
                              <span className="text-muted-foreground">
                                {monthlySpend
                                  ? (
                                      (details.amount / monthlySpend) *
                                      100
                                    ).toFixed(0)
                                  : 0}
                                %
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {details.count}{' '}
                              {t('dashboard.subscriptionsCount')} ·{' '}
                              {displayCurrency} {money(details.amount)}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {t('subscriptions.empty')}
                      </p>
                    )}
                    {categories.length === 1 &&
                      categories[0][0] === 'Other' && (
                        <Link
                          className="text-xs font-medium text-primary hover:underline"
                          to="/subscriptions"
                        >
                          {t('dashboard.assignCategories')}
                          {' →'}
                        </Link>
                      )}
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="flex h-full flex-col gap-4">
              <Card className="flex-1 rounded-xl border-border/70">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>{t('dashboard.upcoming')}</CardTitle>
                  <Link
                    className="rounded-md px-2 py-1 text-sm font-medium text-primary no-underline transition-colors hover:bg-primary/10 hover:text-primary"
                    to="/subscriptions"
                  >
                    {t('dashboard.viewAll')} →
                  </Link>
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                  {upcoming.length ? (
                    upcoming.map((s) => {
                      const payment = nextPayment(s);
                      const Icon = paymentIcon(s.name);
                      return (
                        <Link
                          to="/subscriptions/$id"
                          params={{ id: s.id }}
                          key={s.id}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border-b py-3 no-underline transition-colors hover:bg-muted/50 last:border-0"
                        >
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${paymentIconClass(s.name)}`}
                          >
                            <Icon />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium capitalize">
                              {s.name}
                            </p>
                            <Badge variant="secondary" className="mt-1 text-xs">
                              {formatDate(payment)} ·{' '}
                              {t('dashboard.inDays', {
                                days: daysBetween(today, payment),
                              })}
                            </Badge>
                          </div>
                          <p className="shrink-0 text-sm font-medium tabular-nums">
                            {s.currency} {money(s.amount)}
                          </p>
                        </Link>
                      );
                    })
                  ) : (
                    <p className="py-8 text-sm text-muted-foreground">
                      {t('dashboard.noUpcoming')}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between border-t pt-4 text-xs">
                    <span className="text-muted-foreground">
                      {t('dashboard.totalNextSevenDays')}
                    </span>
                    <span className="font-semibold">
                      {displayCurrency} {money(totalNextSevenDays)}
                    </span>
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-xl border-border/70">
                <CardHeader>
                  <CardTitle>{t('dashboard.quickInsights')}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 text-sm">
                  {highest ? (
                    <>
                      <div className="flex justify-between gap-4 border-b border-border/50 pb-3">
                        <span className="text-muted-foreground">
                          {t('dashboard.highestSubscription')}
                        </span>
                        <span className="font-medium">
                          {highest.name} ({highestShare}%)
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-muted-foreground">
                      {t('dashboard.noUpcoming')}
                    </p>
                  )}
                  <div className="flex justify-between gap-4 border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">
                      {t('dashboard.averagePerSub')}
                    </span>
                    <span className="font-medium">
                      {displayCurrency}{' '}
                      {money(active.length ? monthlySpend / active.length : 0)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">
                      {t('dashboard.nextCharge')}
                    </span>
                    <span className="font-medium tabular-nums">
                      {firstPayment
                        ? `${formatDate(firstPayment)} · ${displayCurrency} ${money(nextDue)}`
                        : t('dashboard.noUpcoming')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
