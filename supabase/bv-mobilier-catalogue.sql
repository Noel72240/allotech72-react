-- BV Mobilier : espace privé pour les seules fiches publiques du catalogue.
-- À exécuter une fois dans Supabase SQL Editor. Aucun stock magasin n’est créé ou modifié.
-- Prérequis existant : fonction public.is_site_admin().
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('bv-mobilier-catalogue','bv-mobilier-catalogue',false,3000000,array['application/json'])
on conflict (id) do nothing;
create policy bv_mobilier_catalogue_select on storage.objects for select to authenticated
using (bucket_id='bv-mobilier-catalogue' and (storage.foldername(name))[1]=auth.uid()::text and public.is_site_admin());
create policy bv_mobilier_catalogue_insert on storage.objects for insert to authenticated
with check (bucket_id='bv-mobilier-catalogue' and (storage.foldername(name))[1]=auth.uid()::text and public.is_site_admin());
create policy bv_mobilier_catalogue_update on storage.objects for update to authenticated
using (bucket_id='bv-mobilier-catalogue' and (storage.foldername(name))[1]=auth.uid()::text and public.is_site_admin())
with check (bucket_id='bv-mobilier-catalogue' and (storage.foldername(name))[1]=auth.uid()::text and public.is_site_admin());
