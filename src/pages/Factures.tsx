import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { generateFacturePDF, buildWhatsAppReminderLink } from '../lib/pdf'
import type { Facture } from '../types'

const statutStyles: Record<string, string> = {
  brouillon: 'bg-slate-100 text-slate-600',
  envoyee: 'bg-blue-100 text-blue-700',
  payee: 'bg-green-100 text-green-700',
  impayee: 'bg-red-100 text-red-700',
}
const statutLabels: Record<string, string> = {
  brouillon: 'Brouillon',
  envoyee: 'Envoyée',
  payee: 'Payée',
  impayee: 'Impayée',
}

export default function Factures() {
  const [factures, setFactures] = useState<Facture[]>([])
  const [loading, setLoading] = useState(true)

  async function loadFactures() {
    setLoading(true)
    const { data } = await supabase
      .from('factures')
      .select('*, client:clients(*), lignes:facture_lignes(*)')
      .order('date_facture', { ascending: false })
    setFactures((data as unknown as Facture[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    loadFactures()
  }, [])

  async function updateStatut(id: string, statut: string) {
    await supabase.from('factures').update({ statut }).eq('id', id)
    loadFactures()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Factures</h1>
          <p className="text-sm text-slate-500">{factures.length} facture(s)</p>
        </div>
        <Link
          to="/factures/nouvelle"
          className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
        >
          + Nouvelle facture
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Kaytحmel...</p>
      ) : factures.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-400 text-sm">
          Ma3ndkch factures baad. <Link to="/factures/nouvelle" className="text-blue-500 underline">Dir l-awla</Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">N°</th>
                <th className="px-4 py-2 font-medium">Client</th>
                <th className="px-4 py-2 font-medium hidden md:table-cell">Date</th>
                <th className="px-4 py-2 font-medium">Total</th>
                <th className="px-4 py-2 font-medium">Statut</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {factures.map((f) => (
                <tr key={f.id} className="border-t border-slate-100">
                  <td className="px-4 py-2.5 font-medium text-slate-800">{f.numero}</td>
                  <td className="px-4 py-2.5 text-slate-600">{f.client?.nom ?? '—'}</td>
                  <td className="px-4 py-2.5 text-slate-500 hidden md:table-cell">
                    {new Date(f.date_facture).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-4 py-2.5 text-slate-800 font-medium">{f.total_ttc.toFixed(2)} DH</td>
                  <td className="px-4 py-2.5">
                    <select
                      value={f.statut}
                      onChange={(e) => updateStatut(f.id, e.target.value)}
                      className={`text-xs rounded-full px-2 py-1 border-0 font-medium ${statutStyles[f.statut]}`}
                    >
                      {Object.entries(statutLabels).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => generateFacturePDF(f)}
                      className="text-blue-600 hover:underline text-xs mr-3"
                    >
                      PDF
                    </button>
                    {f.statut === 'impayee' && f.client?.telephone && (
                      <a
                        href={buildWhatsAppReminderLink(f.client.telephone, f.client.nom, f.numero, f.total_ttc)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-green-600 hover:underline text-xs"
                      >
                        Rappel WhatsApp
                      </a>
                    )}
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
