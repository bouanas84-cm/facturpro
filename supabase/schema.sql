-- ============================================
-- FacturPro — Schema initial
-- Copie had code f Supabase Dashboard > SQL Editor > Run
-- ============================================

-- CLIENTS
create table clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nom text not null,
  ice text,
  telephone text,
  email text,
  adresse text,
  created_at timestamptz not null default now()
);

-- PRODUITS / STOCK
create table produits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nom text not null,
  prix_unitaire numeric(10,2) not null default 0,
  quantite_stock numeric(10,2) not null default 0,
  seuil_alerte numeric(10,2) not null default 5,
  unite text not null default 'unité',
  created_at timestamptz not null default now()
);

-- FACTURES
create table factures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references clients(id) on delete restrict,
  numero text not null,
  date_facture date not null default current_date,
  date_echeance date,
  statut text not null default 'brouillon' check (statut in ('brouillon','envoyee','payee','impayee')),
  sous_total numeric(10,2) not null default 0,
  tva_taux numeric(5,2) not null default 20,
  tva_montant numeric(10,2) not null default 0,
  total_ttc numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, numero)
);

-- LIGNES DE FACTURE
create table facture_lignes (
  id uuid primary key default gen_random_uuid(),
  facture_id uuid not null references factures(id) on delete cascade,
  produit_id uuid references produits(id) on delete set null,
  description text not null,
  quantite numeric(10,2) not null default 1,
  prix_unitaire numeric(10,2) not null default 0,
  total_ligne numeric(10,2) not null default 0
);

-- ============================================
-- ROW LEVEL SECURITY — kolla user ychouf ghi les données dyalo
-- ============================================
alter table clients enable row level security;
alter table produits enable row level security;
alter table factures enable row level security;
alter table facture_lignes enable row level security;

create policy "clients_owner" on clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "produits_owner" on produits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "factures_owner" on factures
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "facture_lignes_owner" on facture_lignes
  for all using (
    exists (select 1 from factures f where f.id = facture_id and f.user_id = auth.uid())
  ) with check (
    exists (select 1 from factures f where f.id = facture_id and f.user_id = auth.uid())
  );

-- Index utiles
create index idx_clients_user on clients(user_id);
create index idx_produits_user on produits(user_id);
create index idx_factures_user on factures(user_id);
create index idx_factures_client on factures(client_id);
create index idx_lignes_facture on facture_lignes(facture_id);
