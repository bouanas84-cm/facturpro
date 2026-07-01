# FacturPro — MVP

App de facturation + stock + CRM light, conçue pour PME/artisans/freelancers au Maroc.
Stack: **React + TypeScript + Vite + Supabase + TailwindCSS**.

## Ach fih l'MVP

- ✅ Auth (email/password) — Supabase
- ✅ Clients (CRUD)
- ✅ Stock/Produits (CRUD + alerte rupture)
- ✅ Factures (création m3a lignes dynamiques, calcul TVA/total auto, déduction stock)
- ✅ Export PDF dial factures
- ✅ Rappels WhatsApp (lien wa.me m3a message pré-rempli, l les factures impayées)
- ✅ Dashboard (CA mois, impayés, produits en rupture)

## Setup — khtwa b khtwa

### 1. Créer projet Supabase (gratuit)
1. Sir l [supabase.com](https://supabase.com) → créer compte → "New Project"
2. Mnin ykoun jahz, sir l **SQL Editor** (f sidebar) → **New query**
3. Copie kolla contenu dial `supabase/schema.sql` (f had projet) → coller → **Run**
4. Sir l **Project Settings > API** → copier `Project URL` w `anon public key`

### 2. Configuration locale (f VS Code dyalek)

```powershell
# Dkhol l dossier dial projet
cd facturpro

# Install dependencies
npm install

# Copie .env.example l .env
copy .env.example .env
```

3mmar `.env` b les valeurs li khditi mn Supabase:
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxxxxxxxxxxx
```

### 3. Lancer l'app

```powershell
npm run dev
```

7ell [http://localhost:5173](http://localhost:5173) — créer compte w bda tjarreb.

### 4. Déploiement (mnin tkoun jahz)

Nafss workflow dial Quick Order — Vercel:
```powershell
npm install -g vercel
vercel
```
Wla connecter l repo GitHub m3a Vercel directement (auto-deploy 3la kolla push).

**Ma tnsach** tzid les mêmes env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) f Vercel project settings.

## Structure

```
src/
  lib/          → Supabase client, Auth context, PDF utils
  pages/        → Dashboard, Clients, Stock, Factures, NouvelleFacture, Login
  components/   → Layout (sidebar navigation)
  types/        → Types TypeScript dial data model
supabase/
  schema.sql    → Schema complet + Row Level Security policies
```

## Ach mazal khass tzid (post-MVP)

- [ ] Rappels WhatsApp automatiques (daba manuel via lien wa.me — l'automatisation khassha WhatsApp Business API, coût mensuel)
- [ ] Multi-utilisateur / équipe (daba 1 compte = 1 espace isolé)
- [ ] Export comptable (Excel/CSV)
- [ ] Conformité DGI (format UBL 2.1 + signature électronique) — mnin tbane les specs techniques officielles (API DGI mazal f développement m3a xHub, décret d'application mazal ma-tsdrch)
- [ ] Templates factures multiples / logo personnalisé
- [ ] Gestion des devis (avant facture)

## Notes techniques

- **RLS (Row Level Security)** mfa33el 3la kolla table — kolla user ychouf ghi les données dyalo, hadchi automatique via Supabase Auth.
- **Numérotation factures**: format `FAC-YYYYMM-XXX`, généré automatiquement.
- **PDF**: généré client-side b `jsPDF` — bla besoin dial backend séparé.
