-- Temporary shared testing workspace: null owner rows only.
-- Existing coach-owned rows retain their original policies and are not published.
alter table public.fb_batches alter column owner_id drop not null;
alter table public.fb_variations alter column owner_id drop not null;
alter table public.fb_sessions alter column owner_id drop not null;
grant select, insert, update, delete on public.fb_batches, public.fb_variations to anon;
grant select, insert, delete on public.fb_sessions to anon;
grant execute on function public.fb_valid_exercises(jsonb) to anon;
create unique index fb_variations_public_name on public.fb_variations (lower(name)) where owner_id is null;
create index fb_batches_public_updated on public.fb_batches (updated_at desc) where owner_id is null;
create index fb_sessions_public_created on public.fb_sessions (created_at desc) where owner_id is null;
create policy fb_batches_public_select on public.fb_batches for select to anon using (owner_id is null);
create policy fb_batches_public_insert on public.fb_batches for insert to anon with check (owner_id is null);
create policy fb_batches_public_update on public.fb_batches for update to anon using (owner_id is null) with check (owner_id is null);
create policy fb_batches_public_delete on public.fb_batches for delete to anon using (owner_id is null);
create policy fb_variations_public_select on public.fb_variations for select to anon using (owner_id is null);
create policy fb_variations_public_insert on public.fb_variations for insert to anon with check (owner_id is null);
create policy fb_variations_public_update on public.fb_variations for update to anon using (owner_id is null) with check (owner_id is null);
create policy fb_variations_public_delete on public.fb_variations for delete to anon using (owner_id is null);
create policy fb_sessions_public_select on public.fb_sessions for select to anon using (owner_id is null);
create policy fb_sessions_public_insert on public.fb_sessions for insert to anon with check (owner_id is null);
create policy fb_sessions_public_delete on public.fb_sessions for delete to anon using (owner_id is null);
