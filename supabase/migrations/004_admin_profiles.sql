create table admin_profiles (
  id   uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'super_admin'))
);

alter table admin_profiles enable row level security;

create policy "admin can read own profile"
  on admin_profiles for select
  using (id = auth.uid());

create policy "super_admin can do all on admin_profiles"
  on admin_profiles for all
  using (
    exists (
      select 1 from admin_profiles
      where id = auth.uid() and role = 'super_admin'
    )
  );
