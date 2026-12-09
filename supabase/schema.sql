-- Blockchain Club VIT Bhopal - Hackathon Portal Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  team_name text not null,
  problem_track text not null,
  leader_email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.portal_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text,
  role text not null check (role in ('leader', 'member')),
  team_id uuid references public.teams(id) on delete set null,
  password_hash text,
  password_set boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_portal_users_email on public.portal_users (email);
create index if not exists idx_portal_users_team_id on public.portal_users (team_id);
