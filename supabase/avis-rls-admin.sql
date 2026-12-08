-- Avis : lecture publique limitée aux avis visibles.
-- Écriture et avis masqués réservés au compte présent dans site_admins.
-- Aucune suppression pour les rôles applicatifs. Aucune ligne d'avis n'est modifiée.

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.site_admins enable row level security;

insert into public.site_admins (user_id)
values ('f5f27530-928a-452f-af14-bf39b1c73380')
on conflict (user_id) do nothing;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.site_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

drop policy if exists "insert avis" on public.avis;
drop policy if exists "delete avis" on public.avis;
drop policy if exists "admin insert avis" on public.avis;
drop policy if exists "admin delete avis" on public.avis;
drop policy if exists avis_insert_auth on public.avis;
drop policy if exists avis_update_auth on public.avis;
drop policy if exists avis_delete_auth on public.avis;
drop policy if exists avis_select_admin on public.avis;
drop policy if exists avis_select_public on public.avis;
drop policy if exists "lecture publique avis" on public.avis;

create policy avis_select_visible
  on public.avis
  for select
  to anon, authenticated
  using (visible is distinct from false);

create policy avis_select_admin
  on public.avis
  for select
  to authenticated
  using (public.is_site_admin());

create policy avis_insert_admin
  on public.avis
  for insert
  to authenticated
  with check (public.is_site_admin());

create policy avis_update_admin
  on public.avis
  for update
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

revoke delete on table public.avis from anon, authenticated;
