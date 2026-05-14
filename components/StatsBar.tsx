'use client'

import { Lead } from '@/types/lead'

interface StatsBarProps {
  leads: Lead[]
}

export default function StatsBar({ leads }: StatsBarProps) {
  const audited = leads.filter((l) => l.audit_completed_at)
  const noWeb = leads.filter((l) => !l.has_website && l.audit_completed_at)
  const highScore = leads.filter((l) => (l.opportunity_score ?? 0) >= 70)
  const contacted = leads.filter((l) => l.status === 'contacted' || l.status === 'qualified')

  const stats = [
    { label: 'Total leads', value: leads.length, color: 'text-gray-900' },
    { label: 'Auditados', value: audited.length, color: 'text-blue-600' },
    { label: 'Sin web', value: noWeb.length, color: 'text-red-600' },
    { label: 'Alta oportunidad', value: highScore.length, color: 'text-orange-600' },
    { label: 'Contactados', value: contacted.length, color: 'text-green-600' },
  ]

  return (
    <div className="grid grid-cols-5 gap-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
          <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
        </div>
      ))}
    </div>
  )
}
