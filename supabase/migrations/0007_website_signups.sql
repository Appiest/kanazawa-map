-- Sign-ups from the website's two forms: "Get involved" on the home page and
-- "Stay in touch" on the support page.
--
-- These people have no account, so nothing here hangs off auth.users. The rows
-- live in the private schema, which the API does not expose, and the only way
-- to add one is a function that the server alone (service role) may call.
-- Signing up again with the same address on the same form replaces the earlier
-- answers rather than adding a second row.
--
-- Safe to run more than once.
create table if not exists private.site_signups (
  id bigint generated always as identity primary key,
  form text not null check (form in ('get_involved', 'stay_in_touch')),
  first_name text not null check (char_length(first_name) between 1 and 80),
  last_name text not null check (char_length(last_name) between 1 and 80),
  email text not null check (
    char_length(email) between 3 and 254
    and position('@' in email) > 1
  ),
  location text check (char_length(location) <= 120),
  program_areas text[] not null default '{}' check (
    program_areas <@ array['connecting_community', 'elevating_stories', 'mentoring', 'donating', 'other']
  ),
  message text check (char_length(message) <= 2400),
  wants_updates boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists site_signups_form_email_key on private.site_signups (form, lower(email));

revoke all on table private.site_signups
from
  public,
  anon,
  authenticated;

-- No policy is defined, so nothing reaches these rows through the API even if
-- the private schema were one day exposed. The function below still can,
-- because it runs as the table's owner.
alter table private.site_signups enable row level security;

-- The form is open to anybody, so the day's new rows are capped. The count and
-- the insert happen behind one lock, so a burst of requests cannot slip past
-- the limit together.
create
or replace function public.record_site_signup (
  p_form text,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_location text default null,
  p_program_areas text[] default '{}',
  p_message text default null,
  p_wants_updates boolean default false
) returns void language plpgsql security definer
set
  search_path = '' as $$
declare
  added_today integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('site.signup', 0));

  select count(*) into added_today
  from private.site_signups
  where created_at > now() - interval '1 day';

  if added_today >= 500 then
    raise exception 'signups_paused' using errcode = 'PT429';
  end if;

  insert into private.site_signups (form, first_name, last_name, email, location, program_areas, message, wants_updates)
  values (
    p_form,
    p_first_name,
    p_last_name,
    p_email,
    p_location,
    coalesce(p_program_areas, '{}'),
    p_message,
    coalesce(p_wants_updates, false)
  )
  on conflict (form, lower(email)) do update
  set
    first_name = excluded.first_name,
    last_name = excluded.last_name,
    location = excluded.location,
    program_areas = excluded.program_areas,
    message = excluded.message,
    wants_updates = excluded.wants_updates,
    updated_at = now();
end;
$$;

revoke all on function public.record_site_signup
from
  public,
  anon,
  authenticated;

grant
execute on function public.record_site_signup to service_role;
