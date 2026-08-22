-- deFounder.ai — Row Level Security
--
-- Default posture: every table requires an authenticated Supabase session.
-- Nothing is readable by anonymous visitors yet, which matches the signup
-- flow in spec section 26 (Landing → Sign Up → ... → Discover). If you
-- later want public /startup/[slug] pages visible to logged-out visitors,
-- add a policy allowing `anon` to select startups where is_published = true
-- (and the matching profile columns you're comfortable exposing).

alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.profile_skills enable row level security;
alter table public.startups enable row level security;
alter table public.startup_requirements enable row level security;
alter table public.interests enable row level security;
alter table public.join_requests enable row level security;
alter table public.matches enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- ─────────────────────────────────────────────────────────────────────────
-- profiles
-- ─────────────────────────────────────────────────────────────────────────

create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ─────────────────────────────────────────────────────────────────────────
-- skills — shared reference list
-- ─────────────────────────────────────────────────────────────────────────

create policy "skills_select_authenticated"
  on public.skills for select
  to authenticated
  using (true);

create policy "skills_insert_custom"
  on public.skills for insert
  to authenticated
  with check (is_custom = true);

-- ─────────────────────────────────────────────────────────────────────────
-- profile_skills
-- ─────────────────────────────────────────────────────────────────────────

create policy "profile_skills_select_authenticated"
  on public.profile_skills for select
  to authenticated
  using (true);

create policy "profile_skills_write_own"
  on public.profile_skills for all
  to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

-- ─────────────────────────────────────────────────────────────────────────
-- startups — published rows are visible to any signed-in user; a founder
-- can always see (and edit) their own, published or not.
-- ─────────────────────────────────────────────────────────────────────────

create policy "startups_select_published_or_own"
  on public.startups for select
  to authenticated
  using (is_published or founder_id = (select auth.uid()));

create policy "startups_insert_own"
  on public.startups for insert
  to authenticated
  with check (founder_id = (select auth.uid()));

create policy "startups_update_own"
  on public.startups for update
  to authenticated
  using (founder_id = (select auth.uid()))
  with check (founder_id = (select auth.uid()));

create policy "startups_delete_own"
  on public.startups for delete
  to authenticated
  using (founder_id = (select auth.uid()));

-- ─────────────────────────────────────────────────────────────────────────
-- startup_requirements — visibility follows the parent startup
-- ─────────────────────────────────────────────────────────────────────────

create policy "startup_requirements_select"
  on public.startup_requirements for select
  to authenticated
  using (
    exists (
      select 1 from public.startups s
      where s.id = startup_requirements.startup_id
        and (s.is_published or s.founder_id = (select auth.uid()))
    )
  );

create policy "startup_requirements_write_own_startup"
  on public.startup_requirements for all
  to authenticated
  using (
    exists (
      select 1 from public.startups s
      where s.id = startup_requirements.startup_id
        and s.founder_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.startups s
      where s.id = startup_requirements.startup_id
        and s.founder_id = (select auth.uid())
    )
  );

-- ─────────────────────────────────────────────────────────────────────────
-- interests — a builder sees their own swipes; a founder sees who's
-- interested in their startup (dashboard "Interested" count, section 15)
-- ─────────────────────────────────────────────────────────────────────────

create policy "interests_select_own_or_founder"
  on public.interests for select
  to authenticated
  using (
    profile_id = (select auth.uid())
    or exists (
      select 1 from public.startups s
      where s.id = interests.startup_id
        and s.founder_id = (select auth.uid())
    )
  );

create policy "interests_write_own"
  on public.interests for all
  to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

-- ─────────────────────────────────────────────────────────────────────────
-- join_requests — builder sees/creates their own; founder sees requests
-- to their startup and can update status (accept/reject, spec section 17)
-- ─────────────────────────────────────────────────────────────────────────

create policy "join_requests_select_own_or_founder"
  on public.join_requests for select
  to authenticated
  using (
    builder_id = (select auth.uid())
    or exists (
      select 1 from public.startups s
      where s.id = join_requests.startup_id
        and s.founder_id = (select auth.uid())
    )
  );

create policy "join_requests_insert_own"
  on public.join_requests for insert
  to authenticated
  with check (builder_id = (select auth.uid()));

create policy "join_requests_update_own_pending"
  on public.join_requests for update
  to authenticated
  using (builder_id = (select auth.uid()))
  with check (builder_id = (select auth.uid()));

create policy "join_requests_founder_responds"
  on public.join_requests for update
  to authenticated
  using (
    exists (
      select 1 from public.startups s
      where s.id = join_requests.startup_id
        and s.founder_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.startups s
      where s.id = join_requests.startup_id
        and s.founder_id = (select auth.uid())
    )
  );

create policy "join_requests_delete_own_pending"
  on public.join_requests for delete
  to authenticated
  using (builder_id = (select auth.uid()) and status = 'pending');

-- ─────────────────────────────────────────────────────────────────────────
-- matches — read-only from the client; rows are created by
-- create_match_on_join_request_accepted() (SECURITY DEFINER), which
-- bypasses RLS, so no insert policy is defined here on purpose.
-- ─────────────────────────────────────────────────────────────────────────

create policy "matches_select_own"
  on public.matches for select
  to authenticated
  using (builder_id = (select auth.uid()) or founder_id = (select auth.uid()));

-- ─────────────────────────────────────────────────────────────────────────
-- chat — visibility follows conversation membership.
-- NOTE (MVP simplification): conversation + participant rows are normally
-- created by create_match_on_join_request_accepted() (SECURITY DEFINER).
-- The insert policies below exist so the app can still open an ad-hoc
-- conversation later; tighten them (e.g. require an existing match) before
-- relying on chat for anything sensitive.
-- ─────────────────────────────────────────────────────────────────────────

create policy "conversations_select_participant"
  on public.conversations for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = conversations.id
        and cp.profile_id = (select auth.uid())
    )
  );

create policy "conversations_insert_authenticated"
  on public.conversations for insert
  to authenticated
  with check (true);

create policy "conversation_participants_select_own_conversations"
  on public.conversation_participants for select
  to authenticated
  using (
    profile_id = (select auth.uid())
    or conversation_id in (
      select conversation_id from public.conversation_participants
      where profile_id = (select auth.uid())
    )
  );

create policy "conversation_participants_insert_self"
  on public.conversation_participants for insert
  to authenticated
  with check (profile_id = (select auth.uid()));

create policy "messages_select_participant"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = messages.conversation_id
        and cp.profile_id = (select auth.uid())
    )
  );

create policy "messages_insert_participant"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = messages.conversation_id
        and cp.profile_id = (select auth.uid())
    )
  );

create policy "messages_update_own_read_state"
  on public.messages for update
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = messages.conversation_id
        and cp.profile_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = messages.conversation_id
        and cp.profile_id = (select auth.uid())
    )
  );

-- ─────────────────────────────────────────────────────────────────────────
-- notifications — no insert policy: rows are created by trigger functions
-- (SECURITY DEFINER) only.
-- ─────────────────────────────────────────────────────────────────────────

create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (profile_id = (select auth.uid()));

create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));
