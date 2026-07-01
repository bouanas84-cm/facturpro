import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import type { Client, Produit } from '../types'

type LigneForm = {
  produit_id: string
  description: string
  quantite: number
  prix_unitaire: number
}

export default function NouvelleFacture() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [clients, setClients] = useState<Client[]>([])
  const [produits, setProduits] = useState<Produit[]>([])
  const [clientId, setClientId] = useState('')
  const [dateFacture, setDateFacture] = useState(new Date().toISOString().slice(0, 10))
  const [dateEcheance, setDateEcheance] = useState('')
  const [tvaTaux, setTvaTaux] = useState(20)
  const [lignes, setLignes] = useState<LigneForm[]>([
    { produit_id: '', description: '', quantite: 1, prix_unitaire: 0 },
  ])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('clients').select('*').order('nom').then(({ data }) => setClients(data ?? []))
    supabase.from('produits').select('*').order('nom').then(({ data }) => setProduits(data ?? []))
  }, [])

  function updateLigne(index: number, patch: Partial<LigneForm>) {
    setLignes((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)))
  }

  function handleProduitSelect(index: number, produitId: string) {
    const produit = produits.find((p) => p.id === produitId)
    if (produit) {
      updateLigne(index, {
        produit_id: produit.id,
        description: produit.nom,
        prix_unitaire: produit.prix_unitaire,
      })
    } else {
      updateLigne(index, { produit_id: '' })
    }
  }

  function addLigne() {
    setLignes((prev) => [...prev, { produit_id: '', description: '', quantite: 1, prix_unitaire: 0 }])
  }

  function removeLigne(index: number) {
    setLignes((prev) => prev.filter((_, i) => i !== index))
  }

  const sousTotal = lignes.reduce((sum, l) => sum + l.quantite * l.prix_unitaire, 0)
  const tvaMontant = (sousTotal * tvaTaux) / 100
  const totalTTC = sousTotal + tvaMontant

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user || !clientId || lignes.length === 0) return
    setSaving(true)

    // Générer numéro de facture: FAC-YYYYMM-XXX
    const { count } = await supabase.from('factures').select('*', { count: 'exact', head: true })
    const numero = `FAC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(
      (count ?? 0) + 1
    ).padStart(3, '0')}`

    const { data: facture, error } = await supabase
      .from('factures')
      .insert({
        user_id: user.id,
        client_id: clientId,
        numero,
        date_facture: dateFacture,
        date_echeance: dateEcheance || null,
        statut: 'brouillon',
        sous_total: sousTotal,
        tva_taux: tvaTaux,
        tva_montant: tvaMontant,
        total_ttc: totalTTC,
      })
      .select()
      .single()

    if (error || !facture) {
      alert('Erreur: ' + error?.message)
      setSaving(false)
      return
    }

    const lignesToInsert = lignes.map((l) => ({
      facture_id: facture.id,
      produit_id: l.produit_id || null,
      description: l.description,
      quantite: l.quantite,
      prix_unitaire: l.prix_unitaire,
      total_ligne: l.quantite * l.prix_unitaire,
    }))
    await supabase.from('facture_lignes').insert(lignesToInsert)

    // Déduire le stock pour les lignes liées à un produit
    for (const l of lignes) {
      if (l.produit_id) {
        const produit = produits.find((p) => p.id === l.produit_id)
        if (produit) {
          await supabase
            .from('produits')
            .update({ quantite_stock: produit.quantite_stock - l.quantite })
            .eq('id', l.produit_id)
        }
      }
    }

    setSaving(false)
    navigate('/factures')
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-bold text-slate-900 mb-6">Nouvelle facture</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-1">
            <label className="text-sm font-medium text-slate-700">Client *</label>
            <select
              required
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="">— Choisir —</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Date facture</label>
            <input
              type="date"
              value={dateFacture}
              onChange={(e) => setDateFacture(e.target.value)}
              className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Échéance</label>
            <input
              type="date"
              value={dateEcheance}
              onChange={(e) => setDateEcheance(e.target.value)}
              className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-800">Articles</h2>
            <button
              type="button"
              onClick={addLigne}
              className="text-xs text-blue-600 hover:underline"
            >
              + Ajouter une ligne
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {lignes.map((l, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <select
                  value={l.produit_id}
                  onChange={(e) => handleProduitSelect(i, e.target.value)}
                  className="col-span-3 border border-slate-300 rounded-lg px-2 py-1.5 text-xs"
                >
                  <option value="">Produit (optionnel)</option>
                  {produits.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Description *"
                  value={l.description}
                  onChange={(e) => updateLigne(i, { description: e.target.value })}
                  className="col-span-4 border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Qté"
                  value={l.quantite}
                  onChange={(e) => updateLigne(i, { quantite: parseFloat(e.target.value) || 0 })}
                  className="col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Prix"
                  value={l.prix_unitaire}
                  onChange={(e) => updateLigne(i, { prix_unitaire: parseFloat(e.target.value) || 0 })}
                  className="col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                />
                <span className="col-span-1 text-xs text-slate-500 text-right">
                  {(l.quantite * l.prix_unitaire).toFixed(0)} DH
                </span>
                {lignes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLigne(i)}
                    className="col-span-12 md:col-span-0 text-xs text-red-500 text-left md:hidden"
                  >
                    Msse7 had ligne
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 mt-4 pt-4 flex flex-col items-end gap-1 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Sous-total:</span>
              <span className="font-medium">{sousTotal.toFixed(2)} DH</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">TVA:</span>
              <select
                value={tvaTaux}
                onChange={(e) => setTvaTaux(parseFloat(e.target.value))}
                className="border border-slate-300 rounded px-1 py-0.5 text-xs"
              >
                <option value={0}>0%</option>
                <option value={7}>7%</option>
                <option value={10}>10%</option>
                <option value={14}>14%</option>
                <option value={20}>20%</option>
              </select>
              <span className="font-medium">{tvaMontant.toFixed(2)} DH</span>
            </div>
            <div className="flex items-center gap-2 text-base">
              <span className="text-slate-700 font-bold">Total TTC:</span>
              <span className="font-bold text-slate-900">{totalTTC.toFixed(2)} DH</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-slate-900 text-white rounded-lg py-3 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {saving ? 'Kaytsjjel...' : 'Enregistrer la facture'}
        </button>
      </form>
    </div>
  )
}
