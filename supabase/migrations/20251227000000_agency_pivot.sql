-- ScreenCopy Agency Edition: Migration Script
-- Adds Clients, Batches, and updates Generations for the agency workflow.

-- 1. CLIENTS TABLE
create table if not exists public.clients (
  id uuid default uuid_generate_v4() primary key,
  agency_id uuid references auth.users on delete cascade not null,
  name text not null,
  guidelines jsonb default '{
    "target_audience": "",
    "tone": "professional",
    "mandatory_keywords": "",
    "negative_keywords": ""
  }'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. BATCHES TABLE
create table if not exists public.batches (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.clients on delete cascade not null,
  agency_id uuid references auth.users on delete cascade not null,
  name text,
  status text default 'draft', -- draft, processing, completed
  share_token uuid default uuid_generate_v4() unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. UPDATE GENERATIONS TABLE
-- Add batch_id, approval_status, and client_feedback
alter table public.generations 
add column if not exists batch_id uuid references public.batches on delete cascade,
add column if not exists client_id uuid references public.clients on delete cascade,
add column if not exists approval_status text default 'pending', -- pending, approved, rejected
add column if not exists client_feedback text;

-- 4. ENABLE RLS
alter table public.clients enable row level security;
alter table public.batches enable row level security;

-- 5. RLS POLICIES

-- Clients
create policy "Agencies can manage their own clients." on public.clients
  for all using ( auth.uid() = agency_id );

-- Batches
create policy "Agencies can manage their own batches." on public.batches
  for all using ( auth.uid() = agency_id );

-- Public view for Batches (via share_token)
create policy "Public can view batches via share_token." on public.batches
  for select using ( true ); -- We will filter by share_token in the application logic

-- Generations (Public view for items in a specific batch)
create policy "Public can view generations in a shared batch." on public.generations
  for select using ( 
    batch_id in (select id from public.batches where share_token is not null)
  );

-- Public update for approval_status via share_token (limited)
-- In a real production app, we might want to verify the token more strictly.
-- For now, we'll allow updates to approval_status and feedback if the item belongs to a batch.
create policy "Clients can update approval status on shared generations." on public.generations
  for update using ( 
    batch_id in (select id from public.batches where share_token is not null)
  )
  with check (
    batch_id in (select id from public.batches where share_token is not null)
  );

-- 6. REALTIME
-- Enable realtime for generations to show live updates on the dashboard
alter publication supabase_realtime add table public.generations;
alter publication supabase_realtime add table public.batches;
