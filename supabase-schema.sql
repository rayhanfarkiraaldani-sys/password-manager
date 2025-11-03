-- Buat tabel passwords
create table if not exists passwords (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) not null,
  title text not null,
  username text,
  password_encrypted text not null,
  iv text not null,
  salt text not null,
  created_at timestamptz default now()
);

-- Aktifkan Row Level Security
alter table passwords enable row level security;

-- Policy RLS (idempotent)
create policy if not exists "select_own" on passwords for select using (auth.uid() = user_id);
create policy if not exists "insert_own" on passwords for insert with check (auth.uid() = user_id);
create policy if not exists "update_own" on passwords for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy if not exists "delete_own" on passwords for delete using (auth.uid() = user_id);

-- Buat tabel items (untuk app directory)
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) not null,
  title text not null,
  desc text,
  file_url text,
  created_at timestamptz default now()
);

-- Aktifkan Row Level Security untuk items
alter table items enable row level security;

-- Policy RLS untuk items (idempotent)
create policy if not exists "select_own_items" on items for select using (auth.uid() = user_id);
create policy if not exists "insert_own_items" on items for insert with check (auth.uid() = user_id);
create policy if not exists "update_own_items" on items for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy if not exists "delete_own_items" on items for delete using (auth.uid() = user_id);

