-- Visibilité et date de réalisation. Les photos déjà publiées restent visibles.

alter table public.galerie add column if not exists visible boolean not null default true;
alter table public.galerie add column if not exists date_realisation date;

do $$
declare r record;
begin
  for r in
    select polname from pg_policy
    where polrelid = 'public.galerie'::regclass
  loop
    execute format('drop policy %I on public.galerie', r.polname);
  end loop;
end $$;

create policy galerie_select_visible
  on public.galerie
  for select
  to anon, authenticated
  using (visible is distinct from false);

create policy galerie_select_admin
  on public.galerie
  for select
  to authenticated
  using (public.is_site_admin());

create policy galerie_insert_admin
  on public.galerie for insert
  to authenticated
  with check (public.is_site_admin());

create policy galerie_update_admin
  on public.galerie for update
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

create policy galerie_delete_admin
  on public.galerie for delete
  to authenticated
  using (public.is_site_admin());
