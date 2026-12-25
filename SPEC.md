# SubTracker — Product & Technical Specification (`SPEC.md`)

## 1. Overview

**SubTracker** is a subscription tracking CRUD web application built to help users monitor recurring monthly and annual subscriptions, calculate monthly spend, track lifetime spend since start date, and analyze spending habits across categories and platforms.

### Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Routing:** TanStack Router (file-based or code-based routes with auth guards)
- **Data Fetching & Caching:** TanStack Query
- **Validation:** Zod
- **UI Components:** `shadcn/ui` + Tailwind CSS + Lucide Icons
- **Backend / Database / Auth:** Supabase (PostgreSQL + Row Level Security + OAuth)
- **Architecture:** Feature-Sliced Design (FSD)

---

## 2. Authentication & Security

- **OAuth Only:** Strictly **Google** and **GitHub** login via Supabase Auth.
- **No Email/Password Login:** Do not build email/password forms, magic links, or custom sign-up inputs.
- **Row Level Security (RLS):** Enabled on all user tables. Every query/mutation must be scoped to `auth.uid() = user_id`.
- **Auth Guards:**
  - `/` (Landing) and `/login` are public.
  - All app routes (`/dashboard`, `/subscriptions`, `/subscriptions/$id`, `/settings`) require an authenticated session. Unauthenticated access redirects to `/login`.
  - Authenticated users visiting `/login` redirect to `/dashboard`.

---

## 3. Database Schema (Supabase PostgreSQL)

### 3.1 `user_settings` Table

Stores per-user preferences for billing cycle calculations and currency display.

```sql
create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_reset_day int not null default 1 check (monthly_reset_day between 1 and 28),
  display_currency text not null default 'EGP' check (display_currency in ('EGP', 'USD')),
  usd_to_egp_rate numeric(10, 2) not null default 50.00 check (usd_to_egp_rate > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

create policy "Users can view own settings"
  on public.user_settings for select using (auth.uid() = user_id);

create policy "Users can insert own settings"
  on public.user_settings for insert with check (auth.uid() = user_id);

create policy "Users can update own settings"
  on public.user_settings for update using (auth.uid() = user_id);
```
