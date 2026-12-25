import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { monthlyCost } from '@/entities/subscription/lib/math';
import {
  useSubscriptionMutation,
  useSubscriptions,
} from '@/entities/subscription/model/queries';
import type { SubscriptionStatus } from '@/shared/api/database.types';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
export function SubscriptionsPage() {
  const { t } = useTranslation();
  const { data = [], isLoading } = useSubscriptions();
  const { remove, create } = useSubscriptionMutation();
  const [status, setStatus] = useState<SubscriptionStatus>('active');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void create
      .mutateAsync({
        name,
        category: 'Other',
        amount: Number(amount),
        currency: 'EGP',
        billing_interval: 'monthly',
        billing_day: 1,
        status: 'active',
        start_date: new Date().toISOString().slice(0, 10),
        icon_preset: 'default',
        notes: null,
      })
      .then(() => {
        setName('');
        setAmount('');
        setAdding(false);
      });
  };
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t('subscriptions.title')}</h1>
          <p className="text-muted-foreground">{t('subscriptions.subtitle')}</p>
        </div>
        <Button onClick={() => setAdding(!adding)}>
          <Plus data-icon="inline-start" />
          {t('subscriptions.add')}
        </Button>
      </div>
      {adding && (
        <Card>
          <CardHeader>
            <CardTitle>{t('subscriptions.add')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="flex flex-wrap gap-3" onSubmit={submit}>
              <Input
                required
                placeholder={t('subscriptions.name')}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                required
                min="0"
                step="0.01"
                type="number"
                placeholder={t('subscriptions.amount')}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <Button type="submit">{t('subscriptions.save')}</Button>
            </form>
          </CardContent>
        </Card>
      )}
      <div className="flex gap-2">
        {(['active', 'paused', 'canceled'] as const).map((item) => (
          <Button
            key={item}
            variant={status === item ? 'default' : 'outline'}
            onClick={() => setStatus(item)}
          >
            {t(`subscriptions.status.${item}`)}
          </Button>
        ))}
      </div>
      {isLoading ? (
        <p>{t('states.loading')}</p>
      ) : data.filter((s) => s.status === status).length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {t('subscriptions.empty')}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data
            .filter((s) => s.status === status)
            .map((s) => (
              <Card key={s.id}>
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-base">
                      <Link to="/subscriptions/$id" params={{ id: s.id }}>
                        {s.name}
                      </Link>
                    </CardTitle>
                    <p className="text-muted-foreground text-sm">
                      {s.category}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {s.currency}{' '}
                    {monthlyCost(s.amount, s.billing_interval).toFixed(2)}
                  </Badge>
                </CardHeader>
                <CardContent className="flex justify-between text-sm text-muted-foreground">
                  <span>
                    {t(`subscriptions.interval.${s.billing_interval}`)} ·{' '}
                    {t('subscriptions.billingDay', { day: s.billing_day })}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={t('subscriptions.delete')}
                    onClick={() => {
                      if (window.confirm(t('subscriptions.confirmDelete')))
                        void remove.mutateAsync(s.id);
                    }}
                  >
                    <Trash2 />
                  </Button>
                </CardContent>
              </Card>
            ))}
        </div>
      )}
    </main>
  );
}
