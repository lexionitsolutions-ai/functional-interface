-- Dedicated tables for Functional Batch; existing applications are untouched.
create function public.fb_valid_exercises(items jsonb) returns boolean
language plpgsql immutable set search_path = '' as $$
declare item jsonb;
begin
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) not between 1 and 200 then return false; end if;
  for item in select value from jsonb_array_elements(items) loop
    if jsonb_typeof(item) <> 'object'
      or jsonb_typeof(item->'name') is distinct from 'string'
      or length(trim(item->>'name')) not between 1 and 100
      or jsonb_typeof(item->'videoId') is distinct from 'string'
      or (item->>'videoId') !~ '^[A-Za-z0-9_-]{11}$'
      or jsonb_typeof(item->'start') is distinct from 'number'
      or jsonb_typeof(item->'end') is distinct from 'number'
      or jsonb_typeof(item->'reps') is distinct from 'number'
      or jsonb_typeof(item->'repTime') is distinct from 'number' then return false; end if;
    if (item->>'start')::numeric < 0
      or (item->>'end')::numeric <= (item->>'start')::numeric
      or (item->>'end')::numeric > 86400
      or (item->>'reps')::numeric not between 1 and 1000
      or trunc((item->>'reps')::numeric) <> (item->>'reps')::numeric
      or (item->>'repTime')::numeric not between 0.5 and 60 then return false; end if;
  end loop;
  return true;
exception when others then return false;
end $$;

create table public.fb_batches (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  description text not null default '' check (length(description) <= 1000),
  music_key text not null default 'energetic' check (music_key in ('energetic','peaceful','meditation','yoga','nature')),
  rest_seconds integer not null default 10 check (rest_seconds between 0 and 300),
  exercises jsonb not null check (public.fb_valid_exercises(exercises)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.fb_variations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  video_id text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  start_seconds numeric not null check (start_seconds >= 0),
  end_seconds numeric not null check (end_seconds > start_seconds and end_seconds <= 86400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index fb_variations_owner_name on public.fb_variations (owner_id, lower(name));
create index fb_batches_owner_updated on public.fb_batches (owner_id, updated_at desc);
create table public.fb_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  batch_name text not null check (length(trim(batch_name)) between 1 and 100),
  completed_exercises integer not null check (completed_exercises between 0 and 200),
  total_exercises integer not null check (total_exercises between 1 and 200 and completed_exercises <= total_exercises),
  duration_seconds integer not null check (duration_seconds between 0 and 172800),
  created_at timestamptz not null default now()
);
create index fb_sessions_owner_created on public.fb_sessions (owner_id, created_at desc);

create function public.fb_touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger fb_batches_updated before update on public.fb_batches for each row execute function public.fb_touch_updated_at();
create trigger fb_variations_updated before update on public.fb_variations for each row execute function public.fb_touch_updated_at();

alter table public.fb_batches enable row level security;
alter table public.fb_variations enable row level security;
alter table public.fb_sessions enable row level security;
revoke all on public.fb_batches, public.fb_variations, public.fb_sessions from anon, authenticated;
grant select, insert, update, delete on public.fb_batches, public.fb_variations to authenticated;
grant select, insert, delete on public.fb_sessions to authenticated;
create policy fb_batches_select on public.fb_batches for select to authenticated using ((select auth.uid()) = owner_id);
create policy fb_batches_insert on public.fb_batches for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy fb_batches_update on public.fb_batches for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy fb_batches_delete on public.fb_batches for delete to authenticated using ((select auth.uid()) = owner_id);
create policy fb_variations_select on public.fb_variations for select to authenticated using ((select auth.uid()) = owner_id);
create policy fb_variations_insert on public.fb_variations for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy fb_variations_update on public.fb_variations for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy fb_variations_delete on public.fb_variations for delete to authenticated using ((select auth.uid()) = owner_id);
create policy fb_sessions_select on public.fb_sessions for select to authenticated using ((select auth.uid()) = owner_id);
create policy fb_sessions_insert on public.fb_sessions for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy fb_sessions_delete on public.fb_sessions for delete to authenticated using ((select auth.uid()) = owner_id);
revoke execute on function public.fb_valid_exercises(jsonb) from public, anon;
grant execute on function public.fb_valid_exercises(jsonb) to authenticated;
revoke execute on function public.fb_touch_updated_at() from public, anon, authenticated;
