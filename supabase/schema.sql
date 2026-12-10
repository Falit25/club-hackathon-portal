-- Blockchain Club VIT Bhopal - Unified Hackathon Portal Schema
-- Safe to run repeatedly (idempotent) in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.portal_settings (
  id integer primary key default 1 check (id = 1),
  registrations_open boolean not null default true,
  hackathon_start_at timestamptz not null default '2026-12-19T09:00:00+05:30',
  stage1_locked boolean not null default false,
  stage2_locked boolean not null default false,
  stage3_locked boolean not null default false,
  winners_locked boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.portal_settings add column if not exists registrations_open boolean not null default true;
alter table public.portal_settings add column if not exists hackathon_start_at timestamptz not null default '2026-12-19T09:00:00+05:30';
alter table public.portal_settings add column if not exists stage1_locked boolean not null default false;
alter table public.portal_settings add column if not exists stage2_locked boolean not null default false;
alter table public.portal_settings add column if not exists stage3_locked boolean not null default false;
alter table public.portal_settings add column if not exists winners_locked boolean not null default false;
alter table public.portal_settings add column if not exists updated_at timestamptz not null default now();

insert into public.portal_settings (id)
values (1)
on conflict (id) do nothing;

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  team_name text not null,
  leader_name text not null,
  leader_email text not null,
  team_size integer not null check (team_size >= 2 and team_size <= 4),
  problem_track text not null,
  project_title text,
  github_url text,
  demo_url text,
  stage1_status text not null default 'pending',
  stage2_status text not null default 'pending',
  stage3_status text not null default 'pending',
  winner_rank integer,
  created_at timestamptz not null default now()
);

alter table public.teams add column if not exists leader_name text not null default '';
alter table public.teams add column if not exists team_size integer not null default 2;
alter table public.teams add column if not exists project_title text;
alter table public.teams add column if not exists github_url text;
alter table public.teams add column if not exists demo_url text;
alter table public.teams add column if not exists stage1_status text not null default 'pending';
alter table public.teams add column if not exists stage2_status text not null default 'pending';
alter table public.teams add column if not exists stage3_status text not null default 'pending';
alter table public.teams add column if not exists winner_rank integer;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'teams_team_size_check'
      and conrelid = 'public.teams'::regclass
  ) then
    alter table public.teams
      add constraint teams_team_size_check check (team_size >= 2 and team_size <= 4);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'teams_stage1_status_check'
      and conrelid = 'public.teams'::regclass
  ) then
    alter table public.teams
      add constraint teams_stage1_status_check check (stage1_status in ('pending', 'passed', 'failed'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'teams_stage2_status_check'
      and conrelid = 'public.teams'::regclass
  ) then
    alter table public.teams
      add constraint teams_stage2_status_check check (stage2_status in ('pending', 'passed', 'failed'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'teams_stage3_status_check'
      and conrelid = 'public.teams'::regclass
  ) then
    alter table public.teams
      add constraint teams_stage3_status_check check (stage3_status in ('pending', 'passed', 'failed'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'teams_winner_rank_check'
      and conrelid = 'public.teams'::regclass
  ) then
    alter table public.teams
      add constraint teams_winner_rank_check check (winner_rank is null or winner_rank in (1, 2, 3));
  end if;
end
$$;

create table if not exists public.portal_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text,
  role text not null default 'member' check (role in ('leader', 'member')),
  team_id uuid references public.teams(id) on delete set null,
  password_hash text,
  password_set boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.portal_users add column if not exists full_name text;
alter table public.portal_users add column if not exists role text not null default 'member';
alter table public.portal_users add column if not exists team_id uuid references public.teams(id) on delete set null;
alter table public.portal_users add column if not exists password_hash text;
alter table public.portal_users add column if not exists password_set boolean not null default false;

create index if not exists idx_portal_users_email on public.portal_users (email);
create index if not exists idx_portal_users_team_id on public.portal_users (team_id);
create index if not exists idx_teams_created_at on public.teams (created_at desc);
