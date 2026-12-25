# SubTracker

> A React web app for tracking recurring subscriptions, billing cycles, spending, and upcoming charges.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Prerequisites](#prerequisites)
4. [Getting Started](#getting-started)
5. [Environment Variables](#environment-variables)
6. [Available Scripts](#available-scripts)
7. [Project Structure](#project-structure)
8. [Architecture & Conventions](#architecture--conventions)
9. [State Management & Data Fetching](#state-management--data-fetching)
10. [Routing](#routing)
11. [Styling & Design System](#styling--design-system)
12. [Code Quality](#code-quality)
13. [Build & Deployment](#build--deployment)
14. [Performance & Accessibility](#performance--accessibility)
15. [Browser Support](#browser-support)
16. [Contributing](#contributing)
17. [Troubleshooting](#troubleshooting)
18. [License & Credits](#license--credits)

## Overview

SubTracker is a subscription-management SPA for monitoring monthly and annual recurring payments. It provides:

- Dashboard summaries for subscription spending and upcoming payments.
- Subscription creation, listing, detail, and update flows.
- Monthly-cost, lifetime-cost, billing-cycle, and next-payment calculations.
- User settings for display currency, USD-to-EGP conversion, and monthly reset day.
- Google and GitHub OAuth through Supabase Auth.
- English and Arabic translations with RTL layout support.

The project is currently version `1.0.0` and uses an MIT license.

## Tech Stack

- React `19.3.1` and TypeScript `5.9.3`.
- Vite `8.4.4` with the React and Tailwind CSS Vite plugins.
- TanStack Router for file-based routing and TanStack Query `5.108.9` for server state.
- TanStack Form and Zod for form state and validation.
- Supabase JS for PostgreSQL access and OAuth authentication.
- Tailwind CSS `4.3.5`, shadcn/ui, Base UI, Lucide, and Huge Icons.
- i18next and react-i18next for English/Arabic localization.
- ESLint, Prettier, Husky, and lint-staged for code quality.

## Prerequisites

- Node.js `>=22.19.0`.
- pnpm `>=12.26.0`.
- A Supabase project configured with Google and GitHub OAuth providers.

## Getting Started

1. Install dependencies: `pnpm install`.
2. Copy `.env.example` to `.env.local` and set both Supabase variables.
3. Apply `supabase/migrations/0001_subtracker_init.sql` to the Supabase project.
4. Run `pnpm dev` and open `http://localhost:5173`.

Configure OAuth redirect URLs in Supabase Authentication → URL Configuration for each environment.

## Environment Variables

Create `.env.local` from `.env.example`:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Together with the key | Supabase project URL. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Together with the URL | Supabase publishable/anon key. |

The app validates these variables with Zod. Both may be left empty for a UI-only local run, but they must either both be set or both be empty. `VITE_` variables are exposed to the browser; never place a Supabase service-role key in them.

Database type generation additionally requires `SUPABASE_PROJECT_ID`:

```bash
SUPABASE_PROJECT_ID=<project-ref> ./scripts/generate-types.sh
```

## Available Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start Vite on port 5173. |
| `pnpm build` | Type-check and create the Vite production bundle. |
| `pnpm lint` | Run ESLint. |
| `pnpm typecheck` | Run TypeScript project builds without emitting files. |
| `pnpm format` | Format the repository with Prettier. |
| `pnpm prepare` | Install Husky hooks. |

## Project Structure

```text
subtracker/
├── public/                 # Static images served by Vite
├── src/
│   ├── app/                # Entrypoint, providers, router, and route files
│   ├── pages/              # Route-level page compositions
│   ├── widgets/            # Larger reusable UI compositions
│   ├── features/           # User actions such as creating a subscription
│   ├── entities/           # Subscription and user-settings domain logic
│   ├── shared/             # UI, API clients, config, hooks, and utilities
│   └── index.css           # Tailwind imports, fonts, and design tokens
├── supabase/migrations/    # PostgreSQL schema and RLS policies
├── scripts/                # Project maintenance scripts
├── .github/workflows/      # GitHub Actions CI workflow
├── package.json            # Scripts and dependencies
├── vite.config.ts          # Vite and TanStack Router configuration
└── tsconfig*.json          # TypeScript project configuration
```

The source follows Feature-Sliced Design. Put new code in the lowest layer that owns it: shared, entities, features, widgets, pages, or app. Use the `@/*` alias for `src/*` imports.

## Architecture & Conventions

Route files in `src/app/routes` stay thin and compose page components. Domain API access and query hooks live under `src/entities`; reusable UI primitives live under `src/shared/ui`. ESLint enforces imports toward lower FSD layers. UI strings use i18next and are maintained in both locale files.

Supabase tables use Row Level Security and scope user-owned records to `auth.uid()`. Do not expose service-role credentials. Database changes belong in a new migration under `supabase/migrations`.

## State Management & Data Fetching

TanStack Query owns Supabase-backed server state. The shared query client uses a 30-second stale time, retries only normalized retryable failures up to two times, and reports normalized errors through translated Sonner notifications. TanStack Form and Zod handle validated form input; UI-only state remains local.

## Routing

TanStack Router generates `src/app/routeTree.gen.ts` from `src/app/routes`.

| Path | Access | Page |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login` | Public | Google/GitHub login |
| `/dashboard` | Authenticated | Spending dashboard |
| `/subscriptions` | Authenticated | Subscription list |
| `/subscriptions/$id` | Authenticated | Subscription detail |
| `/settings` | Authenticated | User settings |

The `_authenticated` route checks the Supabase session and redirects unauthenticated users to `/login` while preserving the requested path. Authenticated users visiting `/login` go to `/dashboard` or a validated return path.

## Styling & Design System

Tailwind CSS and shadcn/ui provide the styling system and primitives. Tokens, light/dark theme values, fonts, and RTL-aware base styles are in `src/index.css`. The app uses Inter and Space Grotesk for Latin text and Cairo for Arabic. Supported locales are English (`en`) and Arabic (`ar`), with document direction following the active locale.

## Code Quality

Run `pnpm lint`, `pnpm typecheck`, and `pnpm build` before submitting changes. Husky runs lint-staged during pre-commit and TypeScript typechecking during pre-push. GitHub Actions runs lint, typecheck, and build for pull requests and pushes to `main` on Ubuntu 24.04 with Node 24.

## Build & Deployment

`pnpm build` writes the Vite production output to `dist/`. This is a client-side SPA, so hosting must serve `index.html` for unknown application routes. No hosting provider or production domain is configured in this repository. Set the two `VITE_` variables in the hosting environment and configure Supabase OAuth redirect URLs there.

## Performance & Accessibility

The app uses Vite production bundling, TanStack Query caching, generated route code, semantic layout elements, translated labels, keyboard-accessible shadcn primitives, visible focus styles, and RTL-aware layout support. Preserve labels, focus visibility, and contrast when adding UI.

## Browser Support

No browserslist configuration is present. The build targets ES2022 through TypeScript and is intended for modern browsers with ES2022 support. Validate the deployed app in current Chromium-based browsers, Firefox, and Safari before release.

## Contributing

Create a focused branch, keep changes within FSD boundaries, add migrations for database changes, and run the local lint, typecheck, and build checks. Pull requests should explain the user-facing change and any required environment or Supabase configuration.

## Troubleshooting

- If environment validation fails, set both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, or leave both empty.
- If OAuth returns to the wrong host, add the exact URL to Supabase Authentication → URL Configuration.
- If a deep link returns a server 404, configure the host's SPA fallback to `/index.html`.
- If database types are stale, set `SUPABASE_PROJECT_ID` and rerun `scripts/generate-types.sh`.

## License & Credits

SubTracker is released under the [MIT License](LICENSE). Copyright © 2026 Youssef Ashraf. It uses React, Vite, TanStack, Supabase, Tailwind CSS, shadcn/ui, and other open-source dependencies listed in `package.json`.
