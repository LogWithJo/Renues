create type public.subscription_status as enum ('active', 'paused', 'canceled');
create type public.billing_interval as enum ('monthly', 'annual');

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_reset_day int not null default 1 check (monthly_reset_day between 1 and 28),
  display_currency text not null default 'EGP' check (display_currency in ('EGP', 'USD')),
  usd_to_egp_rate numeric(10, 2) not null default 50.00 check (usd_to_egp_rate > 0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120), category text not null default 'Other',
  amount numeric(12, 2) not null check (amount >= 0), currency text not null default 'EGP' check (currency in ('EGP', 'USD')),
  billing_interval public.billing_interval not null default 'monthly', billing_day int not null check (billing_day between 1 and 31),
  status public.subscription_status not null default 'active', start_date date not null, icon_preset text not null default 'default',
  notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create index subscriptions_user_status_idx on public.subscriptions(user_id, status);
create index subscriptions_user_category_idx on public.subscriptions(user_id, category);
create index subscriptions_user_billing_idx on public.subscriptions(user_id, billing_day);

alter table public.user_settings enable row level security;
alter table public.subscriptions enable row level security;

create policy "Users can view own settings" on public.user_settings for select using (auth.uid() = user_id);
create policy "Users can insert own settings" on public.user_settings for insert with check (auth.uid() = user_id);
create policy "Users can update own settings" on public.user_settings for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can view own subscriptions" on public.subscriptions for select using (auth.uid() = user_id);
create policy "Users can insert own subscriptions" on public.subscriptions for insert with check (auth.uid() = user_id);
create policy "Users can update own subscriptions" on public.subscriptions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own subscriptions" on public.subscriptions for delete using (auth.uid() = user_id);

create or replace function public.set_updated_at() returns trigger language plpgsql security invoker set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
create trigger user_settings_updated_at before update on public.user_settings for each row execute function public.set_updated_at();
create trigger subscriptions_updated_at before update on public.subscriptions for each row execute function public.set_updated_at();
