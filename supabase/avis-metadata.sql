-- Colonnes additives. Aucun avis existant n'est modifié ni supprimé.
alter table public.avis add column if not exists plateforme text;
alter table public.avis add column if not exists note smallint;
alter table public.avis add column if not exists date_avis date;
alter table public.avis add column if not exists url text;
alter table public.avis add column if not exists visible boolean not null default true;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'avis_note_check'
  ) then
    alter table public.avis
      add constraint avis_note_check check (note is null or note between 1 and 5);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'avis_plateforme_check'
  ) then
    alter table public.avis
      add constraint avis_plateforme_check check (
        plateforme is null
        or plateforme in ('google', 'allovoisin', 'facebook', 'pagesjaunes')
      );
  end if;
end $$;

-- Le public ne voit que les avis visibles. Un compte connecté (admin) voit tout.
alter policy "lecture publique avis" on public.avis using (visible is distinct from false);
alter policy avis_select_public on public.avis using (visible is distinct from false);

do $$
begin
  if not exists (
    select 1 from pg_policy where polname = 'avis_select_admin' and polrelid = 'public.avis'::regclass
  ) then
    create policy avis_select_admin on public.avis
      for select to authenticated
      using (true);
  end if;
end $$;
