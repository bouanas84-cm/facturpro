import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Facture, Produit } from '../types'

export default function Dashboard() {
  const [factures, setFactures] = useState<Facture[]>([])
  const [produits, setProduits] = useState<Produit[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: f }, { data: p }] = await Promise.all([
        supabase.from('factures').select('*, client:clients(*)').order('date_facture', { ascending: false }),
        supabase.from('produits').select('*'),
      ])
      setFactures((f as unknown as Facture[]) ?? [])
      setProduits(p ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const now = new Date()
  const facturesCeMois = factures.filter((f) => {
    const d = new Date(f.date_facture)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const caMois = facturesCeMois.filter((f) => f.statut === 'payee').reduce((sum, f) => sum + f.total_ttc, 0)
  const impayees = factures.filter((f) => f.statut === 'impayee')
  const montantImpaye = impayees.reduce((sum, f) => sum + f.total_ttc, 0)
  const enRupture = produits.filter((p) => p.quantite_stock <= p.seuil_alerte)

  if (loading) return <p className="text-sm text-slate-400">Kaytحmel...</p>

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500 mb-1">CA ce mois (payé)</p>
          <p className="text-2xl font-bold text-slate-900">{caMois.toFixed(0)} DH</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500 mb-1">Impayés</p>
          <p className="text-2xl font-bold text-red-600">{montantImpaye.toFixed(0)} DH</p>
          <p className="text-xs text-slate-400 mt-0.5">{impayees.length} facture(s)</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500 mb-1">Factures ce mois</p>
          <p className="text-2xl font-bold text-slate-900">{facturesCeMois.length}</p>
        </div>
      </div>

      {enRupture.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-amber-800 mb-1">⚠️ Stock faible ({enRupture.length})</p>
          <ul className="text-sm text-amber-700 list-disc list-inside">
            {enRupture.slice(0, 5).map((p) => (
              <li key={p.id}>
                {p.nom} — bqa {p.quantite_stock} {p.unite}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <h2 className="text-sm font-bold text-slate-800 mb-3">Dernières factures</h2>
        {factures.length === 0 ? (
          <p className="text-sm text-slate-400">Ma3ndkch factures baad.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {factures.slice(0, 5).map((f) => (
              <div key={f.id} className="flex items-center justify-between text-sm py-1.5 border-b border-slate-50 last:border-0">
                <span className="text-slate-600">{f.client?.nom ?? '—'}</span>
                <span className="text-slate-400 text-xs">{f.numero}</span>
                <span className="font-medium text-slate-800">{f.total_ttc.toFixed(0)} DH</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
