export type Client = {
  id: string
  user_id: string
  nom: string
  ice: string | null
  telephone: string | null
  email: string | null
  adresse: string | null
  created_at: string
}

export type Produit = {
  id: string
  user_id: string
  nom: string
  prix_unitaire: number
  quantite_stock: number
  seuil_alerte: number
  unite: string
  created_at: string
}

export type FactureStatut = 'brouillon' | 'envoyee' | 'payee' | 'impayee'

export type Facture = {
  id: string
  user_id: string
  client_id: string
  numero: string
  date_facture: string
  date_echeance: string | null
  statut: FactureStatut
  sous_total: number
  tva_taux: number
  tva_montant: number
  total_ttc: number
  created_at: string
  // joined
  client?: Client
  lignes?: FactureLigne[]
}

export type FactureLigne = {
  id: string
  facture_id: string
  produit_id: string | null
  description: string
  quantite: number
  prix_unitaire: number
  total_ligne: number
}
