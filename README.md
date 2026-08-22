# deFounder.ai

Skeleton for the deFounder.ai marketplace: Next.js 16 (App Router) + Supabase
(Postgres, Auth, RLS). This covers the **DB schema, Auth, and project
structure** — the Marketplace/Matching UI and the AI Idea Builder are the
next phase (placeholders are already wired up so nothing needs restructuring
later).

Verified: `npm install`, `next build`, and `eslint` all pass clean in a
sandboxed environment before this was handed off (fonts excepted — see
below, that's a network thing, not a code thing).

## Stack

- **Next.js 16.3** (App Router, Turbopack, `proxy.ts` — the new name for
  `middleware.ts` since Next 16)
- **React 19.2**, TypeScript, Tailwind CSS v4 (CSS-first config, no
  `tailwind.config.ts`)
- **Supabase**: Postgres + Auth (email/password + Google) + Row Level
  Security. `@supabase/ssr` for cookie-based sessions.
- Fonts: **Rubik** (display) + **Heebo** (body) — both have full Hebrew
  glyph coverage, loaded via `next/font/google`.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create the Supabase project

1. Create a project at [database.new](https://database.new).
2. In **Project Settings → API**, copy the **Project URL** and the
   **publishable** key (older dashboards call it "anon public" — same
   value).

### 3. Environment variables

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
from step 2. Leave `SUPABASE_SERVICE_ROLE_KEY` for later — nothing in this
skeleton needs it yet, and it must never be exposed to the browser.

### 4. Run the migrations

Option A — Supabase CLI (recommended):

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

`YOUR_PROJECT_REF` is the id in your project URL:
`https://YOUR_PROJECT_REF.supabase.co`.

Option B — no CLI: open the Supabase Dashboard → **SQL Editor**, and run the
four files in `supabase/migrations/` **in order** (the numeric prefixes are
the order).

### 5. Turn on Google sign-in

1. **Google Cloud Console** → APIs & Services → Credentials → Create OAuth
   client ID (Web application). Add this Authorized redirect URI:
   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
2. **Supabase Dashboard** → Authentication → Providers → Google: paste the
   Client ID and Client Secret, enable the provider.
3. **Supabase Dashboard** → Authentication → URL Configuration: set **Site
   URL** to `http://localhost:3000` and add `http://localhost:3000/auth/callback`
   to **Redirect URLs**. Update both to your real domain when you deploy.

Email/password sign-in needs no extra setup — it's on by default.

### 6. Run it

```bash
npm run dev
```

Open `http://localhost:3000`. Sign up, pick "יש לי רעיון" / "אני רוצה
להצטרף למיזמים" / "שניהם", and you should land on `/dashboard`.

## Deploying

- **Frontend**: push to GitHub, import into Vercel, add the same env vars
  from `.env.local` (plus `NEXT_PUBLIC_SITE_URL` set to your real domain).
- **Database**: stays on Supabase — no separate deploy step, just keep
  running `supabase db push` for new migrations.
- Update the Supabase **Site URL** / **Redirect URLs** and the Google OAuth
  **Authorized redirect URI** to match your production domain once you have
  one.

## How matching works (a design decision worth knowing about)

The spec (section 10) describes Tinder-style "both sides express interest →
It's a Match," but only fully specifies one direction of swiping (builder →
startup, sections 2 and 7) alongside a separate, more rigorous "Join this
startup" flow with founder Accept/Reject (section 17). Rather than invent an
unspecified second mechanic — founders swiping on individual builder
profiles — this schema treats a founder's **Accept** on a join request as
their side of the mutual interest. The moment a `join_requests` row flips to
`accepted`, a trigger creates the `matches` row, opens a `conversations`
thread, and notifies both people. `interests` (the ❤️/❌ swipe) still exists
and drives the founder's "N interested" counts.

If you'd rather have founders swipe on individual builders too, that's a
contained change: add a `target_profile_id` to `interests` and extend (or
add a sibling to) `create_match_on_join_request_accepted()` in
`supabase/migrations/20260820000003_functions_triggers.sql`.

## What's built vs. what's next

**Built:** schema + RLS for the full MVP list (spec section 24), auth
(email/password + Google, with the founder/builder/both picker at signup),
session handling via `proxy.ts` + `getClaims()`, the dashboard shell with
real (currently empty) queries against every table, the public landing
page.

**Next, in roughly the order the spec's own MVP flow suggests:**

1. Idea creation form + the AI Idea Builder wizard (spec section 13) —
   `startups` and `startup_requirements` are ready for it.
2. The Discover/Marketplace filters and the swipe/Interested UI (section
   8–10) — `interests` is ready.
3. The "Join this startup" form + founder Accept/Reject screen (section
   17) — `join_requests` is ready, and accepting one already auto-creates
   the match + conversation.
4. Realtime chat UI (section 11) — `conversations` / `messages` are ready;
   wire up `supabase.channel(...).on('postgres_changes', ...)` for the
   live updates.
5. The actual Match Score algorithm (section 9) — `matches.score` is a
   nullable column waiting for it.

## Design notes

Typography: **Rubik** for headings, **Heebo** for body text — both are
built for Hebrew/Latin pairing, unlike most "characterful" display fonts
that simply don't ship Hebrew glyphs. Color: a deep indigo/ink base instead
of pure black, an ember accent (`spark`) for primary actions, and a
separate mint (`match`) reserved only for match/success states so it stays
meaningful when it shows up. The hero's two drifting, connecting cards are
the one deliberate signature moment — a literal picture of the product's
whole premise (an idea + a person, becoming one venture) rather than a
generic hero graphic.

Nav labels in the sidebar (Dashboard, Discover, My Ideas, ...) are kept in
English on purpose — that's what spec section 15 itself uses, even though
the rest of the product copy is Hebrew.

## Project structure

```
src/
  app/
    (auth)/login, (auth)/signup       — public auth pages
    auth/callback/route.ts            — OAuth + email-confirmation handler
    (dashboard)/...                   — everything behind the login wall
    page.tsx                          — landing page
    layout.tsx, globals.css           — RTL shell, design tokens
  components/
    auth/    — LoginForm, SignupForm (client components)
    landing/ — Hero, ConnectingCards, HowItWorks, Footer
    layout/  — Sidebar, MobileNav
    ui/      — Button, Card, Input
  lib/supabase/
    client.ts   — browser client
    server.ts   — server client (Server Components / Actions / Route Handlers)
    proxy.ts    — updateSession(), called from the root proxy.ts
  proxy.ts      — Next.js 16's replacement for middleware.ts
  types/database.types.ts — hand-written; replace via `npm run types:generate`
                            once the project is live
supabase/migrations/       — run in numeric order
```
