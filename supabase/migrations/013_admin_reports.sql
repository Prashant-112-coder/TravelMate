create table if not exists public.user_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid not null references public.profiles(id) on delete cascade,
 category text not null check(category in ('user','trip','safety','technical','other')),
 target_id uuid,
 details text not null check(char_length(trim(details)) between 10 and 2000),
 status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
 admin_note text,
 reviewed_by uuid references public.profiles(id) on delete set null,
 reviewed_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists user_reports_status_created_idx on public.user_reports(status,created_at desc);
create index if not exists user_reports_reporter_idx on public.user_reports(reporter_id,created_at desc);
alter table public.user_reports enable row level security;
create policy "user_reports_insert_own" on public.user_reports for insert to authenticated with check((select auth.uid())=reporter_id);
create policy "user_reports_select_own" on public.user_reports for select to authenticated using((select auth.uid())=reporter_id);
grant insert,select on public.user_reports to authenticated;
