-- Events reviewed by Nikkei Nexus, and no more messages between members.
--
-- Members can no longer write to each other through the map, so the relay,
-- its log and the moderators' view of busy senders go.
--
-- A gathering is now an event, and Nikkei Nexus approves each one before it
-- shows. The poster sees their own event while it waits, and gets an email
-- when it is approved or turned down. Events name a real address, which is
-- longer than the old "where to find you" line.
--
-- The functions that changed shape get new names (upcoming_events,
-- post_event), because the checks run 0006 a second time after this file and
-- 0006 recreates the old ones with their old return types.
--
-- Safe to run more than once.

-- ---------------------------------------------------------------------------
-- Messages are gone.
-- ---------------------------------------------------------------------------
drop function if exists public.claim_contact_message (uuid, bigint, integer);

drop function if exists public.moderation_busy_senders ();

drop table if exists private.contact_messages;

-- ---------------------------------------------------------------------------
-- Review state. Events posted before this change were already public, so they
-- stay approved; every new one waits.
-- ---------------------------------------------------------------------------
do $$
begin
  create type public.event_review as enum('pending', 'approved', 'rejected');
exception
  when duplicate_object then null;
end
$$;

alter table public.gatherings
add column if not exists review public.event_review not null default 'approved';

alter table public.gatherings
alter column review
set default 'pending';

alter table public.gatherings
add column if not exists reviewed_at timestamptz;

alter table public.gatherings
add column if not exists reviewed_by uuid references auth.users (id) on delete set null;

alter table public.gatherings
add column if not exists review_note text check (char_length(review_note) <= 500);

create index if not exists gatherings_pending_idx on public.gatherings (created_at)
where
  review = 'pending';

alter table public.gatherings
drop constraint if exists gatherings_place_check;

alter table public.gatherings
drop constraint if exists gatherings_place_length;

alter table public.gatherings
add constraint gatherings_place_length check (char_length(trim(place)) between 1 and 200);

-- ---------------------------------------------------------------------------
-- What the map shows: approved events, and the caller's own while they wait.
-- ---------------------------------------------------------------------------
drop function if exists public.upcoming_gatherings ();

drop function if exists public.post_gathering (text, text, text, double precision, double precision, timestamptz);

create
or replace function public.upcoming_events () returns table (
  seq bigint,
  title text,
  place text,
  note text,
  lng double precision,
  lat double precision,
  starts_at timestamptz,
  mine boolean,
  review public.event_review
) language sql stable security definer
set
  search_path = '' as $$
  select
    event.seq, event.title, event.place, event.note,
    event.lng, event.lat, event.starts_at,
    event.host_id = auth.uid(), event.review
  from public.gatherings as event
  where auth.uid() is not null
    and event.starts_at >= now()
    and event.starts_at <= now() + interval '365 days'
    and (event.review = 'approved' or (event.host_id = auth.uid() and event.review = 'pending'))
  order by event.starts_at
  limit 200;
$$;

create
or replace function public.post_event (
  p_title text,
  p_place text,
  p_note text,
  p_lng double precision,
  p_lat double precision,
  p_starts_at timestamptz
) returns table (
  seq bigint,
  title text,
  place text,
  note text,
  lng double precision,
  lat double precision,
  starts_at timestamptz,
  mine boolean,
  review public.event_review
) language plpgsql security definer
set
  search_path = '' as $$
declare
  caller uuid := auth.uid();
  posted uuid;
begin
  perform private.assert_can_write(caller);
  if p_starts_at < now() - interval '1 minute' or p_starts_at > now() + interval '365 days' then
    raise exception 'gathering_time' using errcode = 'PT400';
  end if;
  perform private.take_quota(caller, 'gathering.write', 5);

  insert into public.gatherings (host_id, title, place, note, lng, lat, starts_at)
  values (caller, trim(p_title), trim(p_place), nullif(trim(p_note), ''), p_lng, p_lat, p_starts_at)
  returning id into posted;

  return query
  select event.seq, event.title, event.place, event.note, event.lng, event.lat, event.starts_at, true, event.review
  from public.gatherings as event
  where event.id = posted;
end;
$$;

-- Typing an address asks the geocoder once a keystroke pause, so it has its
-- own, larger allowance than dropping a tag.
create
or replace function public.note_address_search () returns void language plpgsql security definer
set
  search_path = '' as $$
declare
  caller uuid := auth.uid();
begin
  perform private.assert_can_write(caller);
  perform private.take_quota(caller, 'address.search', 200);
end;
$$;

-- ---------------------------------------------------------------------------
-- Review. Every function checks is_moderator() itself.
-- ---------------------------------------------------------------------------
create
or replace function public.moderation_pending_events () returns table (
  seq bigint,
  title text,
  place text,
  note text,
  lng double precision,
  lat double precision,
  starts_at timestamptz,
  created_at timestamptz,
  host_name text
) language plpgsql stable security definer
set
  search_path = '' as $$
begin
  perform private.assert_moderator();
  return query
  select
    event.seq, event.title, event.place, event.note, event.lng, event.lat,
    event.starts_at, event.created_at, pin.display_name
  from public.gatherings as event
  left join public.pins as pin on pin.owner_id = event.host_id
  where event.review = 'pending' and event.starts_at >= now()
  order by event.created_at
  limit 100;
end;
$$;

-- Returns the poster's account id so the server can email them. Only a
-- pending event can be decided, so two moderators acting at once cannot both
-- send the poster an answer.
create
or replace function public.moderation_review_event (p_seq bigint, p_approve boolean, p_note text) returns uuid language plpgsql security definer
set
  search_path = '' as $$
declare
  poster uuid;
begin
  perform private.assert_moderator();
  if char_length(coalesce(p_note, '')) > 500 then
    raise exception 'invalid_input' using errcode = 'PT400';
  end if;

  update public.gatherings
  set
    review = case when p_approve then 'approved'::public.event_review else 'rejected'::public.event_review end,
    reviewed_at = now(),
    reviewed_by = auth.uid(),
    review_note = nullif(trim(p_note), '')
  where seq = p_seq and review = 'pending'
  returning host_id into poster;

  if poster is null then
    raise exception 'event_not_pending' using errcode = 'PT409';
  end if;
  return poster;
end;
$$;

-- ---------------------------------------------------------------------------
-- Who may call what.
-- ---------------------------------------------------------------------------
revoke all on function public.upcoming_events,
public.post_event,
public.note_address_search,
public.moderation_pending_events,
public.moderation_review_event
from
  public,
  anon,
  authenticated;

grant
execute on function public.upcoming_events,
public.post_event,
public.note_address_search,
public.moderation_pending_events,
public.moderation_review_event to authenticated;
