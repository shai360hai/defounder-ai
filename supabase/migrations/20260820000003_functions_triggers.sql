-- deFounder.ai — functions & triggers
--
-- How matching works in this schema (documenting the product decision):
-- The spec (section 10) describes a Tinder-style "both sides express
-- interest → It's a Match!" but only fully specifies one direction of
-- swiping (builder → startup, sections 2 and 7) and a separate, more
-- rigorous "Join this startup" flow with founder Accept/Reject (section 17).
-- Rather than invent a second, unspecified "founder swipes on builder
-- profiles" mechanic, this schema treats the founder's Accept on a
-- join_request as their side of the mutual interest. A `matches` row —
-- which unlocks chat — is created automatically the moment a join_request
-- flips to 'accepted'. `interests` (the ❤️/❌ swipe) still exists and drives
-- the founder's "N interested" counts and future recommendation logic.
-- If you'd rather have founders swipe on individual builders too, that's a
-- straightforward extension: add a `target_profile_id` to `interests` and
-- adjust create_match_on_join_request_accepted() (or add a sibling
-- function) to also fire on mutual `interests` rows.

-- ─────────────────────────────────────────────────────────────────────────
-- updated_at bookkeeping
-- ─────────────────────────────────────────────────────────────────────────

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.startups
  for each row execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.join_requests
  for each row execute function public.handle_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- Auto-create a profile row when someone signs up.
-- Reads `full_name` / `user_type` from the signUp() `options.data` payload
-- (see src/app/(auth)/signup — the "מה אני?" step, spec section 4).
-- ─────────────────────────────────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, user_type)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    coalesce((new.raw_user_meta_data ->> 'user_type')::public.user_type, 'founder')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────
-- Notification helper (spec section 16)
-- ─────────────────────────────────────────────────────────────────────────

create or replace function public.create_notification(
  p_profile_id uuid,
  p_type text,
  p_content text,
  p_link text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (profile_id, type, content, link)
  values (p_profile_id, p_type, p_content, p_link);
end;
$$;

-- Someone showed interest in your startup.
create or replace function public.notify_founder_on_interest()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_founder_id uuid;
  v_startup_name text;
  v_startup_slug text;
begin
  if new.status = 'interested' then
    select founder_id, name, slug into v_founder_id, v_startup_name, v_startup_slug
    from public.startups where id = new.startup_id;

    if v_founder_id is not null and v_founder_id <> new.profile_id then
      perform public.create_notification(
        v_founder_id,
        'startup_interest',
        'מישהו התעניין במיזם "' || coalesce(v_startup_name, '') || '" שלך',
        '/startup/' || v_startup_slug
      );
    end if;
  end if;
  return new;
end;
$$;

create trigger on_interest_created
  after insert on public.interests
  for each row execute function public.notify_founder_on_interest();

-- A builder applied to join your startup.
create or replace function public.notify_founder_on_join_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_founder_id uuid;
  v_startup_name text;
  v_startup_slug text;
begin
  select founder_id, name, slug into v_founder_id, v_startup_name, v_startup_slug
  from public.startups where id = new.startup_id;

  if v_founder_id is not null then
    perform public.create_notification(
      v_founder_id,
      'join_request',
      'התקבלה בקשת הצטרפות חדשה למיזם "' || coalesce(v_startup_name, '') || '"',
      '/startup/' || v_startup_slug
    );
  end if;
  return new;
end;
$$;

create trigger on_join_request_created
  after insert on public.join_requests
  for each row execute function public.notify_founder_on_join_request();

-- Founder accepts/rejects a join request (spec section 17) → on accept,
-- create the match + a conversation the two of them can chat in.
create or replace function public.create_match_on_join_request_accepted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_founder_id uuid;
  v_startup_name text;
  v_startup_slug text;
  v_conversation_id uuid;
begin
  if new.status = 'accepted' and old.status is distinct from 'accepted' then
    select founder_id, name, slug into v_founder_id, v_startup_name, v_startup_slug
    from public.startups where id = new.startup_id;

    insert into public.matches (startup_id, builder_id, founder_id)
    values (new.startup_id, new.builder_id, v_founder_id)
    on conflict (startup_id, builder_id) do nothing;

    insert into public.conversations (startup_id)
    values (new.startup_id)
    returning id into v_conversation_id;

    insert into public.conversation_participants (conversation_id, profile_id)
    values
      (v_conversation_id, new.builder_id),
      (v_conversation_id, v_founder_id);

    perform public.create_notification(
      new.builder_id,
      'join_request_accepted',
      'הבקשה שלך להצטרף למיזם "' || coalesce(v_startup_name, '') || '" אושרה!',
      '/startup/' || v_startup_slug
    );
  elsif new.status = 'rejected' and old.status is distinct from 'rejected' then
    perform public.create_notification(
      new.builder_id,
      'join_request_rejected',
      'הבקשה שלך להצטרף למיזם לא אושרה הפעם',
      null
    );
  end if;
  return new;
end;
$$;

create trigger on_join_request_status_change
  after update on public.join_requests
  for each row execute function public.create_match_on_join_request_accepted();
