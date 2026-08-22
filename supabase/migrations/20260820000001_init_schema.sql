-- deFounder.ai — core schema
-- Covers the MVP scope from the spec (section 24): profiles, skills,
-- startups, requirements, interests, matches, join requests, chat,
-- notifications. Equity, ratings, and payments are intentionally left
-- out for now (spec section 24 defers them past MVP).

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────────────

create type public.user_type as enum ('founder', 'builder', 'both');

create type public.startup_stage as enum (
  'idea', 'research', 'prototype', 'mvp', 'active', 'has_customers', 'has_revenue'
);

create type public.interest_status as enum ('interested', 'passed');

create type public.join_request_status as enum ('pending', 'accepted', 'rejected');

create type public.compensation_pref as enum ('equity', 'salary', 'partnership', 'undecided');

-- ─────────────────────────────────────────────────────────────────────────
-- profiles — one row per auth.users row (spec section 5)
-- ─────────────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  bio text,
  location text,
  linkedin_url text,
  website_url text,
  github_url text,
  portfolio_url text,
  user_type public.user_type not null default 'founder',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Extends auth.users. Created automatically by handle_new_user() on signup.';

-- ─────────────────────────────────────────────────────────────────────────
-- skills — predefined tag list (spec section 5) + user-added custom ones
-- ─────────────────────────────────────────────────────────────────────────

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_custom boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.profile_skills (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  level smallint check (level between 1 and 5),
  primary key (profile_id, skill_id)
);

-- ─────────────────────────────────────────────────────────────────────────
-- startups — the idea/project a founder publishes (spec section 6)
-- ─────────────────────────────────────────────────────────────────────────

create table public.startups (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references public.profiles (id) on delete cascade,
  slug text not null unique,
  name text not null,
  tagline text,
  description text,
  problem text,
  target_audience text,
  solution text,
  stage public.startup_stage not null default 'idea',
  category text,
  location text,
  is_remote boolean not null default true,
  logo_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.startups.slug is 'Powers the public /startup/[slug] URL from spec section 14.';

-- what the founder is looking for (spec section 6, "מה אני מחפש?")
create table public.startup_requirements (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  role text not null,
  skill_id uuid references public.skills (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- interests — the ❤️ Interested / ❌ Not Interested swipe (spec section 10)
-- Direction: a builder expressing interest in a startup. See the README
-- ("How matching works") for why founder-side reciprocation is modeled
-- through join_requests rather than a mirrored swipe table.
-- ─────────────────────────────────────────────────────────────────────────

create table public.interests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  startup_id uuid not null references public.startups (id) on delete cascade,
  status public.interest_status not null,
  created_at timestamptz not null default now(),
  unique (profile_id, startup_id)
);

-- ─────────────────────────────────────────────────────────────────────────
-- join_requests — "Join this startup" application (spec section 17)
-- ─────────────────────────────────────────────────────────────────────────

create table public.join_requests (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  builder_id uuid not null references public.profiles (id) on delete cascade,
  motivation text,
  contribution text,
  time_commitment text,
  compensation_pref public.compensation_pref not null default 'undecided',
  status public.join_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (startup_id, builder_id)
);

-- ─────────────────────────────────────────────────────────────────────────
-- matches — created automatically when a join request is accepted
-- (see 20260820000003_functions_triggers.sql). Unlocks chat.
-- ─────────────────────────────────────────────────────────────────────────

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  builder_id uuid not null references public.profiles (id) on delete cascade,
  founder_id uuid not null references public.profiles (id) on delete cascade,
  score numeric(5, 2),
  created_at timestamptz not null default now(),
  unique (startup_id, builder_id)
);

comment on column public.matches.score is 'Match Score from spec section 9. NULL until the scoring function is implemented.';

-- ─────────────────────────────────────────────────────────────────────────
-- chat (spec section 11)
-- ─────────────────────────────────────────────────────────────────────────

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid references public.startups (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  primary key (conversation_id, profile_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- notifications (spec section 16)
-- ─────────────────────────────────────────────────────────────────────────

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  content text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────────────────────────────────

create index idx_startups_founder_id on public.startups (founder_id);
create index idx_startups_category on public.startups (category) where is_published;
create index idx_startups_stage on public.startups (stage) where is_published;
create index idx_startup_requirements_startup_id on public.startup_requirements (startup_id);
create index idx_interests_startup_id on public.interests (startup_id);
create index idx_join_requests_startup_id on public.join_requests (startup_id);
create index idx_join_requests_builder_id on public.join_requests (builder_id);
create index idx_matches_builder_id on public.matches (builder_id);
create index idx_matches_founder_id on public.matches (founder_id);
create index idx_conversation_participants_profile_id on public.conversation_participants (profile_id);
create index idx_messages_conversation_id on public.messages (conversation_id, created_at);
create index idx_notifications_profile_unread on public.notifications (profile_id, is_read, created_at desc);
