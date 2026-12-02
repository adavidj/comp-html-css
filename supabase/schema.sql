-- ============================================================
-- PIXEL QUEST — Schéma Supabase (offre gratuite)
-- À exécuter en une fois dans : Supabase → SQL Editor → New query
-- ============================================================

-- 1. Profils (un par compte d'authentification)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Joueur',
  email text,
  xp integer not null default 0,
  crystals integer not null default 0,
  streak integer not null default 0,
  lessons_done integer not null default 0,
  weekly_xp integer not null default 0,
  last_active date,
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_xp_idx on public.profiles (xp desc);
create index if not exists profiles_weekly_idx on public.profiles (weekly_xp desc);

-- 2. Équipes
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  quest_target integer not null default 5000,
  created_at timestamptz not null default now()
);

create index if not exists teams_code_idx on public.teams (code);

-- 3. Membres d'équipe
create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create index if not exists team_members_user_idx on public.team_members (user_id);

-- 4. Messages d'équipe
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_team_idx on public.messages (team_id, created_at);

-- 5. Mise à jour automatique de updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch
before update on public.profiles
for each row execute function public.touch_updated_at();

-- 6. Création automatique du profil à l'inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 7. Droits d'accès pour l'API (RLS filtre ensuite les lignes)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.profiles, public.teams, public.team_members, public.messages to authenticated;
grant all privileges on public.profiles, public.teams, public.team_members, public.messages to service_role;
grant execute on function public.touch_updated_at() to authenticated, service_role;

-- 8. Sécurité au niveau des lignes (RLS)
alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.messages enable row level security;

-- Profils : lisibles par les membres connectés, modifiables uniquement par soi-même.
drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profile insert own" on public.profiles;
create policy "profile insert own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "profile update own" on public.profiles;
create policy "profile update own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Équipes
drop policy if exists "teams readable" on public.teams;
create policy "teams readable" on public.teams
  for select to authenticated using (true);

drop policy if exists "teams insert own" on public.teams;
create policy "teams insert own" on public.teams
  for insert to authenticated with check (auth.uid() = owner_id);

drop policy if exists "teams update owner" on public.teams;
create policy "teams update owner" on public.teams
  for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "teams delete owner" on public.teams;
create policy "teams delete owner" on public.teams
  for delete to authenticated using (auth.uid() = owner_id);

-- Membres
drop policy if exists "members readable" on public.team_members;
create policy "members readable" on public.team_members
  for select to authenticated using (true);

drop policy if exists "member join self" on public.team_members;
create policy "member join self" on public.team_members
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "member leave self" on public.team_members;
create policy "member leave self" on public.team_members
  for delete to authenticated using (auth.uid() = user_id);

-- Messages
drop policy if exists "messages readable" on public.messages;
create policy "messages readable" on public.messages
  for select to authenticated using (true);

drop policy if exists "messages insert self" on public.messages;
create policy "messages insert self" on public.messages
  for insert to authenticated with check (auth.uid() = user_id);
