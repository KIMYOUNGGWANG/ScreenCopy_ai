-- Fix Generations RLS and add ownership policy
drop policy if exists "Public can view shared generations." on public.generations;
create policy "Public can view shared generations." on public.generations
  for select using ( 
    batch_id in (select id from public.batches where share_token is not null)
  );

drop policy if exists "Users can manage their own generations." on public.generations;
create policy "Users can manage their own generations." on public.generations
  for all using ( auth.uid() = user_id );
