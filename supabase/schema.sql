-- CampusTrace AI — Supabase Database Schema (Phase 1)

-- Enable pgcrypto if needed for gen_random_uuid() (built-in on Postgres 13+)
create extension if not exists pgcrypto;

-- 1. Items table (Lost & Found reports)
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  user_email text not null,
  type text not null check (type in ('lost', 'found')),
  title text not null,
  description text,
  campus_zone text,
  event_time timestamptz,
  image_url text,
  ai_tags jsonb default '[]'::jsonb,
  hidden_details jsonb default '{}'::jsonb,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- 2. Matches table (AI-paired lost & found items + verification state)
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  lost_item_id uuid not null references public.items(id) on delete cascade,
  found_item_id uuid not null references public.items(id) on delete cascade,
  score int not null default 0,
  match_reason text,
  verification_questions jsonb default '[]'::jsonb,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  pickup_code text,
  created_at timestamptz not null default now()
);

-- 3. Notifications table (In-app user alerts)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  message text not null,
  match_id uuid references public.matches(id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Performance indexes
create index if not exists idx_items_type_status on public.items (type, status);
create index if not exists idx_matches_lost_found on public.matches (lost_item_id, found_item_id);
create index if not exists idx_notifications_user_email on public.notifications (user_email, is_read);
