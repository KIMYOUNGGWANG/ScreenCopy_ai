-- AgencyOS: Full Database Setup (Consolidated)
-- This script initializes Workspaces, Clients, Batches, and updates Generations.

-- 0. ENABLE UUID EXTENSION
create extension if not exists "uuid-ossp";

-- 1. WORKSPACES TABLE
create table if not exists public.workspaces (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  owner_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. CLIENTS TABLE
create table if not exists public.clients (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  name text not null,
  brand_guidelines text default '',
  status text default 'active', -- active, inactive
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. BATCHES TABLE
create table if not exists public.batches (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.clients on delete cascade not null,
  name text,
  status text default 'draft', -- draft, processing, review, approved
  share_token uuid default uuid_generate_v4() unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. UPDATE GENERATIONS TABLE
-- Ensure columns exist for the agency workflow
alter table public.generations 
add column if not exists batch_id uuid references public.batches on delete cascade,
add column if not exists client_id uuid references public.clients on delete cascade,
add column if not exists approval_status text default 'pending', -- pending, approved, rejected
add column if not exists client_feedback text;

-- 5. ENABLE RLS
alter table public.workspaces enable row level security;
alter table public.clients enable row level security;
alter table public.batches enable row level security;

-- 6. RLS POLICIES

-- Workspaces
drop policy if exists "Users can manage their own workspaces." on public.workspaces;
create policy "Users can manage their own workspaces." on public.workspaces
  for all using ( auth.uid() = owner_id );

-- Clients (Workspace-based)
drop policy if exists "Users can manage clients in their workspaces." on public.clients;
create policy "Users can manage clients in their workspaces." on public.clients
  for all using ( 
    workspace_id in (select id from public.workspaces where owner_id = auth.uid())
  );

-- Batches (Workspace-based)
drop policy if exists "Users can manage batches in their workspaces." on public.batches;
create policy "Users can manage batches in their workspaces." on public.batches
  for all using ( 
    client_id in (
      select id from public.clients 
      where workspace_id in (select id from public.workspaces where owner_id = auth.uid())
    )
  );

-- Public view for Batches (via share_token)
drop policy if exists "Public can view shared batches." on public.batches;
create policy "Public can view shared batches." on public.batches
  for select using ( true );

-- Generations (Public view for items in a shared batch)
drop policy if exists "Public can view shared generations." on public.generations;
create policy "Public can view shared generations." on public.generations
  for select using ( 
    batch_id in (select id from public.batches where share_token is not null)
  );

-- Public update for approval_status
drop policy if exists "Clients can update approval status on shared generations." on public.generations;
create policy "Clients can update approval status on shared generations." on public.generations
  for update using ( 
    batch_id in (select id from public.batches where share_token is not null)
  )
  with check (
    batch_id in (select id from public.batches where share_token is not null)
  );

-- 7. REALTIME
-- Wrap in a safe check for publication
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'workspaces') then
    alter publication supabase_realtime add table public.workspaces;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'clients') then
    alter publication supabase_realtime add table public.clients;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'batches') then
    alter publication supabase_realtime add table public.batches;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'generations') then
    alter publication supabase_realtime add table public.generations;
  end if;
exception when others then
  raise notice 'Could not add tables to publication: %', sqlerrm;
end $$;
