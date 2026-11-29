-- Run this SQL once in your Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null,
  language text not null default 'zh',
  status text not null default 'new',
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  wechat text not null default '',
  preferred_time text not null default '',
  notes text not null default '',
  agent_notes text not null default '',
  context jsonb not null default '{}'::jsonb,
  valuation jsonb
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);

-- Keep Row Level Security enabled so public anon keys cannot read/write leads.
-- Server routes use SUPABASE_SERVICE_ROLE_KEY, which safely bypasses RLS on the backend.
alter table public.leads enable row level security;
