create table tournament_sessions (
  id               uuid primary key default gen_random_uuid(),
  tournament_id    uuid not null references tournaments(id) on delete cascade,
  participant_name text not null,
  session_token    text not null unique,
  ip_hash          text,
  joined_at        timestamptz not null default now(),
  expires_at       timestamptz not null
);

create index on tournament_sessions(tournament_id);
create index on tournament_sessions(session_token);

alter table tournament_sessions enable row level security;

create policy "admin can do all on sessions"
  on tournament_sessions for all
  using (
    exists (select 1 from admin_profiles where id = auth.uid())
  );
