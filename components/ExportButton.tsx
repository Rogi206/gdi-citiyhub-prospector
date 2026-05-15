'use client'

import { useState } from 'react'
import { Lead } from '@/types/lead'

interface ExportButtonProps {
  leads: Lead[]
  selectedIds: string[]
}

export default function ExportButton({ leads, selectedIds }: ExportButtonProps) {
  const [loading, setLoading] = useState(false)

  const exportLeads = async (all: boolean) => {
    const toExport = all ? leads : leads.filter((l) => selectedIds.includes(l.id))

    if (toExport.length === 0) {
      alert('No hay leads para exportar')
      return
    }

    setLoading(true)
    try {
      const [exportRes, leadsRes] = await Promise.all([
        fetch('/api/export', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ leads: toExport }),
        }),
        fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(toExport),
        }),
      ])

      if (!exportRes.ok) throw new Error('Error al exportar')
      if (!leadsRes.ok) {
        const err = await leadsRes.json()
        alert(`Error al guardar en Supabase: ${JSON.stringify(err)}`)
      }

      const blob = await exportRes.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `prospectos-gdi-${Date.now()}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Error al generar el Excel')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex gap-2">
      {selectedIds.length > 0 && (
        <button
          onClick={() => exportLeads(false)}
          disabled={loading}
          className="text-sm px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors"
        >
          {loading ? 'Exportando...' : `Exportar seleccionados (${selectedIds.length})`}
        </button>
      )}
      <button
        onClick={() => exportLeads(true)}
        disabled={loading || leads.length === 0}
        className="text-sm px-4 py-2 bg-gray-800 hover:bg-gray-900 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
      >
        {loading ? 'Exportando...' : `Exportar todos (${leads.length})`}
      </button>
    </div>
  )
}
