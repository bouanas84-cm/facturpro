import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import type { Client } from '../types'

export default function Clients() {
  const { user } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nom: '', ice: '', telephone: '', email: '', adresse: '' })

  async function loadClients() {
    setLoading(true)
    const { data } = await supabase.from('clients').select('*').order('created_at', { ascending: false })
    setClients(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    loadClients()
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    await supabase.from('clients').insert({ ...form, user_id: user.id })
    setForm({ nom: '', ice: '', telephone: '', email: '', adresse: '' })
    setShowForm(false)
    loadClients()
  }

  async function handleDelete(id: string) {
    if (!confirm('Wach mt2akked bghiti tmsse7 had client?')) return
    await supabase.from('clients').delete().eq('id', id)
    loadClients()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-500">{clients.length} client(s)</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
        >
          {showForm ? 'Annuler' : '+ Nouveau client'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-4 mb-6 grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          <input
            required
            placeholder="Nom du client *"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            placeholder="ICE"
            value={form.ice}
            onChange={(e) => setForm({ ...form, ice: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            placeholder="Téléphone (ex: 0612345678)"
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            placeholder="Adresse"
            value={form.adresse}
            onChange={(e) => setForm({ ...form, adresse: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm md:col-span-2"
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
      ) : clients.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 text-sm">
          Ma3ndkch clients baad. Zid l-awel dyalek.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Nom</th>
                <th className="px-4 py-2 font-medium hidden md:table-cell">Téléphone</th>
                <th className="px-4 py-2 font-medium hidden md:table-cell">ICE</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="px-4 py-2.5 font-medium text-slate-800">{c.nom}</td>
                  <td className="px-4 py-2.5 text-slate-500 hidden md:table-cell">{c.telephone || '—'}</td>
                  <td className="px-4 py-2.5 text-slate-500 hidden md:table-cell">{c.ice || '—'}</td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-red-500 hover:underline text-xs"
                    >
                      Msse7
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
