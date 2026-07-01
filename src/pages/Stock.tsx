import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import type { Produit } from '../types'

export default function Stock() {
  const { user } = useAuth()
  const [produits, setProduits] = useState<Produit[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    nom: '',
    prix_unitaire: '',
    quantite_stock: '',
    seuil_alerte: '5',
    unite: 'unité',
  })

  async function loadProduits() {
    setLoading(true)
    const { data } = await supabase.from('produits').select('*').order('nom')
    setProduits(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    loadProduits()
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    await supabase.from('produits').insert({
      user_id: user.id,
      nom: form.nom,
      prix_unitaire: parseFloat(form.prix_unitaire) || 0,
      quantite_stock: parseFloat(form.quantite_stock) || 0,
      seuil_alerte: parseFloat(form.seuil_alerte) || 5,
      unite: form.unite,
    })
    setForm({ nom: '', prix_unitaire: '', quantite_stock: '', seuil_alerte: '5', unite: 'unité' })
    setShowForm(false)
    loadProduits()
  }

  async function handleDelete(id: string) {
    if (!confirm('Wach mt2akked?')) return
    await supabase.from('produits').delete().eq('id', id)
    loadProduits()
  }

  const enRupture = produits.filter((p) => p.quantite_stock <= p.seuil_alerte)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Stock & Produits</h1>
          <p className="text-sm text-slate-500">{produits.length} produit(s)</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
        >
          {showForm ? 'Annuler' : '+ Nouveau produit'}
        </button>
      </div>

      {enRupture.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-amber-800 mb-1">⚠️ {enRupture.length} produit(s) f rupture/proche</p>
          <ul className="text-sm text-amber-700 list-disc list-inside">
            {enRupture.map((p) => (
              <li key={p.id}>
                {p.nom} — bqa {p.quantite_stock} {p.unite}
              </li>
            ))}
          </ul>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-4 mb-6 grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          <input
            required
            placeholder="Nom du produit *"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm md:col-span-2"
          />
          <input
            required
            type="number"
            step="0.01"
            placeholder="Prix unitaire (DH) *"
            value={form.prix_unitaire}
            onChange={(e) => setForm({ ...form, prix_unitaire: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            placeholder="Unité (kg, pièce, litre...)"
            value={form.unite}
            onChange={(e) => setForm({ ...form, unite: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            step="0.01"
            placeholder="Quantité en stock *"
            value={form.quantite_stock}
            onChange={(e) => setForm({ ...form, quantite_stock: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Seuil d'alerte (défaut 5)"
            value={form.seuil_alerte}
            onChange={(e) => setForm({ ...form, seuil_alerte: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="bg-blue-500 text-white rounded-lg py-2 text-sm font-medium md:col-span-2"
          >
            Enregistrer
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-400">Kaytحmel...</p>
      ) : produits.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 text-sm">
          Ma3ndkch produits baad.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Produit</th>
                <th className="px-4 py-2 font-medium">Prix</th>
                <th className="px-4 py-2 font-medium">Stock</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {produits.map((p) => {
                const alert = p.quantite_stock <= p.seuil_alerte
                return (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="px-4 py-2.5 font-medium text-slate-800">{p.nom}</td>
                    <td className="px-4 py-2.5 text-slate-500">{p.prix_unitaire.toFixed(2)} DH</td>
                    <td className={`px-4 py-2.5 ${alert ? 'text-amber-600 font-medium' : 'text-slate-500'}`}>
                      {p.quantite_stock} {p.unite} {alert && '⚠️'}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-500 hover:underline text-xs"
                      >
                        Msse7
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
