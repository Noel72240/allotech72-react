-- Grille publiée. Les valeurs initiales reprennent la grille déjà en ligne.
-- Un brouillon n'apparaît sur le site qu'après publication.

create table if not exists public.tariff_items (
  id text primary key,
  label text not null,
  price text not null,
  category text,
  note text,
  requires_model boolean not null default false,
  needs_part boolean not null default false,
  part_price text,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.tariff_drafts (
  item_id text primary key references public.tariff_items (id) on delete cascade,
  label text not null,
  price text not null,
  note text,
  part_price text,
  updated_at timestamptz not null default now()
);

create table if not exists public.tariff_history (
  id bigint generated always as identity primary key,
  item_id text not null,
  before_state jsonb not null,
  after_state jsonb not null,
  published_at timestamptz not null default now()
);

alter table public.tariff_items enable row level security;
alter table public.tariff_drafts enable row level security;
alter table public.tariff_history enable row level security;

drop policy if exists tariff_items_select on public.tariff_items;
create policy tariff_items_select
  on public.tariff_items for select
  to anon, authenticated
  using (true);

drop policy if exists tariff_items_write on public.tariff_items;
create policy tariff_items_write
  on public.tariff_items for update
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists tariff_items_insert on public.tariff_items;
create policy tariff_items_insert
  on public.tariff_items for insert
  to authenticated
  with check (public.is_site_admin());

drop policy if exists tariff_drafts_admin on public.tariff_drafts;
create policy tariff_drafts_admin
  on public.tariff_drafts for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists tariff_history_admin on public.tariff_history;
create policy tariff_history_admin
  on public.tariff_history for select
  to authenticated
  using (public.is_site_admin());

drop policy if exists tariff_history_insert on public.tariff_history;
create policy tariff_history_insert
  on public.tariff_history for insert
  to authenticated
  with check (public.is_site_admin());

insert into public.tariff_items (id, label, price, category, note, requires_model, needs_part, sort_order)
values
  ('diagnostic', 'Diagnostic (tél. ou sur place)', 'Gratuit', 'diagnostic', null, false, false, 10),
  ('virus-malware', 'Suppression virus / malware', 'dès 25 €', 'depannage', null, false, false, 20),
  ('nettoyage-pc', 'Nettoyage / entretien PC', '40 €', 'depannage', null, false, false, 30),
  ('reinstall-windows', 'Réinstallation Windows', '50 €', 'logiciel', null, false, false, 40),
  ('bios', 'Mise à jour BIOS / pilotes', '25 €', 'hardware', null, false, false, 50),
  ('install-logiciels', 'Installation de logiciels (jusqu’à 5)', '15 €', 'logiciel', null, false, false, 60),
  ('ram', 'Ajout / remplacement RAM', '15 €', 'hardware', null, false, true, 70),
  ('ssd-labor', 'Installation SSD (main-d’œuvre)', '30 €', 'hardware', null, false, true, 80),
  ('clavier-portable', 'Remplacement clavier PC portable', '30 €', 'hardware', null, false, true, 90),
  ('montage-pc', 'Montage PC complet', '50–100 €', 'hardware', null, false, true, 100),
  ('ecran-telephone', 'Écran téléphone', '30–60 €', 'telephone', 'Selon marque / modèle', true, true, 110),
  ('batterie-telephone', 'Batterie téléphone', '40 €', 'telephone', 'Selon marque / modèle', true, true, 120),
  ('vitre-arriere', 'Vitre arrière téléphone', '30 €', 'telephone', 'Selon marque / modèle', true, true, 130),
  ('connecteur-charge', 'Connecteur de charge', 'dès 20 €', 'telephone', 'Selon marque / modèle', true, true, 140),
  ('config-tablette', 'Config. tablette / WhatsApp', '15 €', 'tablette', null, false, false, 150),
  ('travel-free', 'Déplacement jusqu’à 10 km', 'Offert', 'deplacement', null, false, false, 160),
  ('travel-beyond', 'Déplacement au-delà de 10 km', 'dès 15 €', 'deplacement', 'Selon distance', false, false, 170)
on conflict (id) do nothing;
