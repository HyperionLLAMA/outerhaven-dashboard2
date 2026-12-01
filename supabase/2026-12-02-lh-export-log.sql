-- Re-exports allowed (2 Dec 2026, Tengku: a teammate couldn't export the same lead again). lh_exports has UNIQUE (kind, key) and the
-- connector can't drop constraints, so exports now log to lh_export_log: one row per export, same columns, no unique key.
create table if not exists public.lh_export_log (like public.lh_exports including defaults including constraints);
alter table public.lh_export_log add primary key (id);
create index if not exists lh_export_log_ck on public.lh_export_log (kind, key);
create index if not exists lh_export_log_li on public.lh_export_log (linkedin_url);
alter table public.lh_export_log enable row level security;
create policy lh_export_log_admin on public.lh_export_log for all to authenticated using (can_access_dashboard()) with check (can_access_dashboard());
insert into public.lh_export_log select * from public.lh_exports on conflict do nothing;
