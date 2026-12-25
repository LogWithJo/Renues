# Vite TanStack FSD Template

Reusable SPA starter with React, TypeScript, TanStack, Supabase Auth, Tailwind, and FSD.

## Setup

Requires Node 22.19+ and pnpm 12.26+. Copy `.env.example` to `.env.local`, add the Supabase URL and publishable key, then run `pnpm install && pnpm dev`.

Configure Google in Supabase Authentication → Providers and add the local and deployed callback URLs under Authentication → URL Configuration. Generate database types with the Supabase CLI and `scripts/generate-types.sh`; this template intentionally has no tables, migrations, or storage.

Theme tokens live in `src/index.css`. The app is an SPA; configure the host to rewrite unknown routes to `/index.html` (for example Vercel `rewrites`, Netlify `_redirects`, or equivalent).

Skills are project-local under `.agents/skills` and TanStack Intent is configured through the project package. Update them with the official `skills` and `@tanstack/intent` CLIs after reviewing each skill. Optional Supabase MCP is documented only; add it locally as read-only and never commit tokens.

Use this repository as a GitHub template: create a new repository from it, copy `.env.example`, and run the checks in `AGENTS.md`.

## Husky and Graphify

Husky runs lint-staged on pre-commit and TypeScript typechecking on pre-push. Hooks are installed automatically by `pnpm install` through the `prepare` script. This starter does not include a test runner or test files.

Graphify prerequisites are Python 3.10+ and [uv](https://docs.astral.sh/uv/). Install the official package with `uv tool install graphifyy`, then register it for Codex in this repository with `graphify install --project --platform codex`. Build or refresh the graph with `graphify update .`; generated files go to `graphify-out/` and are ignored. The Husky pre-commit hook refreshes it opportunistically when the `graphify` executable is available.
