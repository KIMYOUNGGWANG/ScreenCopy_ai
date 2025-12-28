-- AgencyOS Alignment Migration
-- Adds Workspaces and refactors Clients/Batches hierarchy.

-- 1. WORKSPACES TABLE
create table if not exists public.workspaces (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  owner_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. MODIFY CLIENTS TABLE
alter table public.clients 
add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

-- Convert guidelines to text if necessary, or just add the new column
alter table public.clients
rename column guidelines to old_guidelines;

alter table public.clients
add column brand_guidelines text;

alter table public.clients
add column status text default 'active';

-- 3. UPDATE RLS FOR WORKSPACES
alter table public.workspaces enable row level security;

create policy "Users can manage their own workspaces." on public.workspaces
  for all using ( auth.uid() = owner_id );

-- 4. UPDATE RLS FOR CLIENTS (Workspace-based)
drop policy if exists "Agencies can manage their own clients." on public.clients;

create policy "Users can manage clients in their workspaces." on public.clients
  for all using ( 
    workspace_id in (select id from public.workspaces where owner_id = auth.uid())
  );

-- 5. UPDATE RLS FOR BATCHES (Workspace-based)
drop policy if exists "Agencies can manage their own batches." on public.batches;

create policy "Users can manage batches in their workspaces." on public.batches
  for all using ( 
    client_id in (
      select id from public.clients 
      where workspace_id in (select id from public.workspaces where owner_id = auth.uid())
    )
  );

-- 6. REALTIME
alter publication supabase_realtime add table public.workspaces;
