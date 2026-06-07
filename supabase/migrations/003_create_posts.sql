create table posts (
  id               uuid primary key default gen_random_uuid(),
  tournament_id    uuid not null references tournaments(id) on delete cascade,
  session_id       uuid references tournament_sessions(id) on delete set null,
  participant_name text not null,
  fish_species     text not null,
  fish_length_cm   numeric(5,1) not null check (fish_length_cm > 0),
  location         text not null,
  photo_url        text not null,
  photo_path       text not null,

  -- EXIF情報（不正チェック用）
  exif_taken_at    timestamptz,
  exif_lat         numeric(10,7),
  exif_lng         numeric(10,7),
  exif_raw         jsonb,

  -- 審査
  status           text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by      uuid references auth.users(id) on delete set null,
  reviewed_at      timestamptz,
  reject_reason    text,

  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index on posts(tournament_id, status);
create index on posts(tournament_id, fish_length_cm desc) where status = 'approved';
create index on posts(session_id);
create index on posts(created_at);

alter table posts enable row level security;

-- 承認済み投稿はAPI Route側でセッション検証後に返す（RLSは管理者のみ直接アクセス）
create policy "admin can do all on posts"
  on posts for all
  using (
    exists (select 1 from admin_profiles where id = auth.uid())
  );
