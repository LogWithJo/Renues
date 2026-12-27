import { useMemo, useState } from 'react';
import {
  Film,
  ChevronDown,
  MoreHorizontal,
  Music,
  Play,
  Plus,
  Search,
} from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { monthlyCost, nextPayment } from '@/entities/subscription/lib/math';
import {
  useSubscriptionMutation,
  useSubscriptions,
} from '@/entities/subscription/model/queries';
import { CreateSubscriptionModal } from '@/features/subscriptions/ui/create-subscription-modal';
import type { SubscriptionStatus } from '@/shared/api/database.types';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
const daysBetween = (from: Date, to: Date) =>
  Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 86_400_000));
const money = (value: number) =>
  new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
const dateLabel = (date: Date) =>
  date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const displayName = (name: string) =>
  name.toLowerCase() === 'youtube'
    ? 'YouTube'
    : name.charAt(0).toUpperCase() + name.slice(1);
const iconFor = (name: string) =>
  /spotify/i.test(name)
    ? Music
    : /netflix/i.test(name)
      ? Film
      : /youtube/i.test(name)
        ? Play
        : Music;
const iconClassFor = (name: string) =>
  /spotify/i.test(name)
    ? 'bg-primary/10 text-primary'
    : /netflix|youtube/i.test(name)
      ? 'bg-destructive/10 text-destructive'
      : 'bg-secondary text-muted-foreground';
export function SubscriptionsPage() {
  const { t } = useTranslation();
  const { data = [], isLoading } = useSubscriptions();
  const { remove, update } = useSubscriptionMutation();
  const [status, setStatus] = useState<SubscriptionStatus>('active');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'price' | 'next'>('price');
  const [sortOpen, setSortOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const today = new Date();
  const counts = {
    active: data.filter((s) => s.status === 'active').length,
    paused: data.filter((s) => s.status === 'paused').length,
    canceled: data.filter((s) => s.status === 'canceled').length,
  };
  const visible = useMemo(
    () =>
      data
        .filter(
          (s) =>
            s.status === status &&
            s.name.toLowerCase().includes(query.toLowerCase()),
        )
        .sort((a, b) =>
          sort === 'price'
            ? monthlyCost(b.amount, b.billing_interval) -
              monthlyCost(a.amount, a.billing_interval)
            : sort === 'next'
              ? nextPayment(a).getTime() - nextPayment(b).getTime()
              : 0,
        ),
    [data, query, sort, status],
  );
  const sortLabel = t(`subscriptions.sort.${sort}`);
  return (
    <main className="mx-auto flex w-full max-w-full min-w-0 flex-col gap-6 px-4 pb-6 pt-3 sm:pt-6 lg:max-w-7xl lg:px-8">
      <header className="flex min-w-0 flex-wrap items-end justify-between gap-4">
        <div className="hidden min-w-0 sm:block">
          <h1 className="truncate text-2xl font-semibold">
            {t('subscriptions.title')}
          </h1>
          <p className="truncate text-muted-foreground">
            {t('subscriptions.subtitle')}
          </p>
        </div>
        <CreateSubscriptionModal
          trigger={
            <Button className="hidden sm:inline-flex">
              <Plus data-icon="inline-start" />
              {t('subscriptions.add')}
            </Button>
          }
        />
      </header>
      <div className="flex min-w-0 flex-col gap-3 border-b border-border/70 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(['active', 'paused', 'canceled'] as const).map((item) => (
            <Button
              key={item}
              variant={status === item ? 'default' : 'outline'}
              onClick={() => setStatus(item)}
            >
              {t(`subscriptions.status.${item}`)}
              <Badge variant={status === item ? 'secondary' : 'outline'}>
                {counts[item]}
              </Badge>
            </Button>
          ))}
        </div>
        <div className="flex min-w-0 items-center gap-2 lg:shrink-0">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="min-w-0 w-full border-border/50 ps-9 pe-3 focus-visible:border-primary/50 lg:w-64"
              aria-label={t('subscriptions.search')}
              placeholder={t('subscriptions.searchShort')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="relative">
            <Button
              variant="outline"
              className="inline-flex shrink-0 items-center"
              onClick={() => setSortOpen(!sortOpen)}
            >
              {t('subscriptions.sortLabel')}: {sortLabel}
              <ChevronDown className="ms-1.5 size-3.5 text-muted-foreground" />
            </Button>
            {sortOpen && (
              <div className="absolute end-0 top-full z-10 mt-2 flex min-w-40 flex-col gap-1 rounded-lg border bg-popover p-1 shadow-lg">
                {(['price', 'next'] as const).map((option) => (
                  <Button
                    key={option}
                    variant="ghost"
                    className="justify-start"
                    onClick={() => {
                      setSort(option);
                      setSortOpen(false);
                    }}
                  >
                    {t(`subscriptions.sort.${option}`)}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {isLoading ? (
        <p>{t('states.loading')}</p>
      ) : visible.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {t('subscriptions.empty')}
          </CardContent>
        </Card>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((s) => {
            const Icon = iconFor(s.name);
            const payment = nextPayment(s);
            return (
              <Card
                key={s.id}
                className="[--card-spacing:--spacing(3.5)] sm:[--card-spacing:--spacing(4)] min-w-0 cursor-pointer gap-4 rounded-xl border-border/70 transition-colors hover:border-primary/40"
              >
                <CardHeader className="flex min-w-0 flex-row items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClassFor(s.name)}`}
                    >
                      <Icon />
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="truncate text-base capitalize">
                        <Link to="/subscriptions/$id" params={{ id: s.id }}>
                          {displayName(s.name)}
                        </Link>
                      </CardTitle>
                      <Badge
                        variant="secondary"
                        className="mt-1 text-[11px] text-muted-foreground"
                      >
                        {s.category}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-start gap-2">
                    <p className="text-right text-base font-semibold tabular-nums sm:text-xl">
                      {s.currency}{' '}
                      {money(monthlyCost(s.amount, s.billing_interval))}
                      <span className="block text-xs font-normal text-muted-foreground">
                        / mo
                      </span>
                    </p>
                    <DropdownMenu
                      open={menu === s.id}
                      onOpenChange={(open) => setMenu(open ? s.id : null)}
                    >
                      <DropdownMenuTrigger
                        render={
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={t('subscriptions.actions')}
                          />
                        }
                      >
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuContent>
                          <DropdownMenuItem
                            render={
                              <Link
                                to="/subscriptions/$id"
                                params={{ id: s.id }}
                              />
                            }
                          >
                            {t('subscriptions.viewDetails')}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              void update.mutateAsync({
                                id: s.id,
                                input: {
                                  status:
                                    s.status === 'paused' ? 'active' : 'paused',
                                },
                              })
                            }
                          >
                            {s.status === 'paused'
                              ? t('subscriptions.resume')
                              : t('subscriptions.pause')}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              if (
                                window.confirm(t('subscriptions.confirmDelete'))
                              )
                                void remove.mutateAsync(s.id);
                            }}
                          >
                            {t('subscriptions.delete')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenuPortal>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="min-w-0 pt-0">
                  <div className="flex min-w-0 items-center justify-between gap-2 border-t pt-3 text-sm">
                    <span className="text-muted-foreground">
                      {t('subscriptions.next')}
                    </span>
                    <Badge
                      variant={
                        daysBetween(today, payment) <= 7
                          ? 'outline'
                          : 'secondary'
                      }
                      className={
                        daysBetween(today, payment) <= 7
                          ? 'border-primary/30 bg-primary/10 text-primary'
                          : ''
                      }
                    >
                      {dateLabel(payment)} ·{' '}
                      {t('dashboard.inDays', {
                        days: daysBetween(today, payment),
                      })}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          <CreateSubscriptionModal
            trigger={
              <Card className="hidden min-h-[116px] cursor-pointer items-center justify-center rounded-xl border border-dashed border-border/70 bg-transparent transition-colors hover:border-primary/40 hover:bg-primary/[0.03] sm:flex">
                <CardContent className="flex flex-col items-center gap-2 text-center text-muted-foreground">
                  <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
                    <Plus />
                  </span>
                  <span className="text-sm font-medium">
                    {t('subscriptions.addAnother')}
                  </span>
                </CardContent>
              </Card>
            }
          />
        </div>
      )}
      <div className="mt-2 flex justify-between border-t border-border/50 pt-4 text-sm text-muted-foreground">
        {t('subscriptions.showing', {
          count: visible.length,
          status: t(`subscriptions.status.${status}`).toLowerCase(),
          total: money(
            visible.reduce(
              (sum, s) => sum + monthlyCost(s.amount, s.billing_interval),
              0,
            ),
          ),
        })}
      </div>
    </main>
  );
}
