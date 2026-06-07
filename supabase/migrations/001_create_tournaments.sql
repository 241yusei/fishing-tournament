create table tournaments (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  description   text,
  password_hash text not null,
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  target_fish   text[] default '{}',
  status        text not null default 'active' check (status in ('draft', 'active', 'ended')),
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index on tournaments(status);
create index on tournaments(ends_at);

alter table tournaments enable row level security;

create policy "public can read non-draft tournaments"
  on tournaments for select
  using (status <> 'draft');

create policy "admin can do all on tournaments"
  on tournaments for all
  using (
    exists (select 1 from admin_profiles where id = auth.uid())
  );
