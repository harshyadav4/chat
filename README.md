# Chat — real-time 1:1 messaging

A production-minded, Telegram-style direct-message app built with **Next.js (App
Router)** and **Supabase** (Postgres + Auth + Realtime + Storage).

## Features

- **Real-time 1:1 DMs** — messages delivered live via Supabase Realtime.
- **Auth** — email/password plus **SSO** (Google, GitHub) via Supabase Auth.
- **Persistent history** — messages stored in Postgres, secured by Row Level Security.
- **Presence & typing** — online indicators and live "typing…" via Realtime presence/broadcast.
- **Media sharing** — send images, capture from the **camera**, and record **voice messages**; stored privately in Supabase Storage and served via short-lived signed URLs.
- **WhatsApp-style ticks** — single (sent / recipient offline), double grey (delivered / online), double green (read).
- Unread badges and a **mobile-first**, Telegram-like UI (light/dark).

## Tech stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Supabase
(`@supabase/ssr`) · Zod · Vitest + Testing Library · Playwright.

## Prerequisites

- Node.js 20+
- Docker (for the local Supabase stack)
- Supabase CLI (installed as a dev dependency — use via `npx supabase …`)

## Getting started (local)

```bash
npm install
cp .env.example .env.local        # local defaults already match the CLI stack
npm run db:start                  # start local Postgres/Auth/Realtime/Storage (Docker)
npm run dev                       # http://localhost:3000
```

`npm run db:start` applies the migration in `supabase/migrations/` automatically.
If you change the schema, run `npm run db:reset` to re-apply, then
`npm run db:types` to regenerate `lib/types.ts`.

Sign up two users (use two browser profiles / an incognito window) to try a
real conversation.

## Environment variables

| Variable | Scope | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | public | API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | anon key (safe in browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | bypasses RLS; never expose to the client |

For SSO, also set the provider credentials (see below). `.env*` is gitignored.

## Enabling SSO

1. Create an OAuth app with the provider and set the callback URL:
   - Local: `http://127.0.0.1:54321/auth/v1/callback`
   - Hosted: `https://<project-ref>.supabase.co/auth/v1/callback`
2. In `supabase/config.toml`, set `enabled = true` for the provider under
   `[auth.external.google]` / `[auth.external.github]`.
3. Provide credentials via env (local: export before `npm run db:start`):
   `SUPABASE_AUTH_GOOGLE_CLIENT_ID`, `SUPABASE_AUTH_GOOGLE_SECRET`
   (and the GitHub equivalents).
4. On a hosted project, configure the providers in the Supabase dashboard instead.

The "Continue with Google/GitHub" buttons are always shown; until a provider is
configured they return a friendly "not configured" message.

## Testing

```bash
npm run typecheck         # tsc --noEmit
npm run lint              # eslint
npm test                 # unit tests (Vitest + Testing Library)
npm run test:coverage    # unit tests with coverage
npm run test:integration # RLS / RPC / triggers against the local DB (needs db:start)
npm run test:e2e         # Playwright end-to-end (needs db:start; boots the dev server)
```

Test pyramid:

- **Unit** — validation, formatting, mappers, rate limiting, `useMessages` logic, and presentational components.
- **Integration** (`tests/integration`) — exercises real Postgres + RLS: participants can read/write, non-participants are blocked, sender spoofing is rejected, `start_conversation` is idempotent, read receipts work.
- **E2E** (`tests/e2e`) — two users sign up, start a DM, and exchange a message that arrives and persists for the other.

## Architecture notes

- **Reads & realtime subscriptions** run client-side through Supabase with **RLS
  as the security boundary**. **Writes** go through Zod-validated **server
  actions** (`app/actions/*`) with RLS as defense-in-depth.
- The conversation model is intentionally 1:1 (`conversations.user1_id < user2_id`,
  unique pair). It can be migrated to group rooms later via a participants table.
- Node < 22 has no global `WebSocket`; `instrumentation.ts` polyfills it for the
  Node server runtime (the Edge runtime already provides it).

## Project structure

```
app/(auth)/…          login & signup
app/(app)/…           protected shell, conversation list, chat route
app/actions/…         server actions (auth, messages, conversations)
app/auth/callback     OAuth / email-link code exchange
components/…          UI (auth, conversations, chat, ui)
hooks/…               realtime hooks (messages, presence, typing, conversations)
lib/…                 supabase clients, queries, validations, storage, helpers
supabase/migrations   schema, RLS, RPCs, storage policies, grants
proxy.ts              session refresh + route protection (Next 16 "proxy")
```

## Deploying

1. Create a hosted Supabase project; push the schema with
   `npx supabase link` then `npx supabase db push`.
2. Enable Realtime replication on `public.messages` (and `public.conversations`)
   and create the `chat-media` storage bucket if not created by the migration.
3. Deploy the Next.js app (e.g. Vercel) with the three env vars set (anon key
   public, service role key server-only). Configure SSO providers in the
   dashboard.
