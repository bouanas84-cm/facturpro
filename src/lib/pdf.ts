import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Facture } from '../types'

export function generateFacturePDF(facture: Facture) {
  const doc = new jsPDF()

  // Header
  doc.setFontSize(20)
  doc.setTextColor(30, 41, 59)
  doc.text('FACTURE', 14, 20)

  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`N° ${facture.numero}`, 14, 27)

  doc.setFontSize(10)
  doc.setTextColor(60, 60, 60)
  doc.text(`Date: ${new Date(facture.date_facture).toLocaleDateString('fr-FR')}`, 150, 20)
  if (facture.date_echeance) {
    doc.text(`Échéance: ${new Date(facture.date_echeance).toLocaleDateString('fr-FR')}`, 150, 26)
  }

  // Client info
  doc.setFontSize(11)
  doc.setTextColor(30, 41, 59)
  doc.text('Client:', 14, 40)
  doc.setFontSize(10)
  doc.setTextColor(60, 60, 60)
  doc.text(facture.client?.nom ?? '—', 14, 46)
  if (facture.client?.ice) doc.text(`ICE: ${facture.client.ice}`, 14, 51)
  if (facture.client?.telephone) doc.text(`Tel: ${facture.client.telephone}`, 14, 56)

  // Lines table
  const rows = (facture.lignes ?? []).map((l) => [
    l.description,
    l.quantite.toString(),
    `${l.prix_unitaire.toFixed(2)} DH`,
    `${l.total_ligne.toFixed(2)} DH`,
  ])

  autoTable(doc, {
    startY: 65,
    head: [['Description', 'Qté', 'Prix unitaire', 'Total']],
    body: rows,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 10 },
  })

  // Totals
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  doc.setFontSize(10)
  doc.setTextColor(60, 60, 60)
  doc.text(`Sous-total: ${facture.sous_total.toFixed(2)} DH`, 140, finalY)
  doc.text(`TVA (${facture.tva_taux}%): ${facture.tva_montant.toFixed(2)} DH`, 140, finalY + 6)
  doc.setFontSize(12)
  doc.setTextColor(30, 41, 59)
  doc.text(`Total TTC: ${facture.total_ttc.toFixed(2)} DH`, 140, finalY + 14)

  doc.save(`Facture_${facture.numero}.pdf`)
}

export function buildWhatsAppReminderLink(telephone: string, clientNom: string, numero: string, montant: number) {
  const cleanPhone = telephone.replace(/[^0-9]/g, '')
  const phoneWithCountryCode = cleanPhone.startsWith('212') ? cleanPhone : `212${cleanPhone.replace(/^0/, '')}`
  const message = encodeURIComponent(
    `Salam ${clientNom}, rappel bsit: facture ${numero} b montant ${montant.toFixed(2)} DH mazal ma-tkhllstch. Chokran 3la ta3awonek 🙏`
  )
  return `https://wa.me/${phoneWithCountryCode}?text=${message}`
}
