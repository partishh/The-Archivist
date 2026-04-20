create table if not exists public.user_archives (
  user_id uuid primary key references auth.users(id) on delete cascade,
  subjects jsonb not null default '[]'::jsonb,
  labours jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_archives enable row level security;

create policy "user_can_select_own_archive"
on public.user_archives
for select
to authenticated
using (auth.uid() = user_id);

create policy "user_can_insert_own_archive"
on public.user_archives
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "user_can_update_own_archive"
on public.user_archives
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
