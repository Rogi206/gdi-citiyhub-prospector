'use client'

import { Lead, LeadStatus } from '@/types/lead'

interface LeadCardProps {
  lead: Lead
  onAudit: (lead: Lead) => void
  onStatusChange: (id: string, status: LeadStatus) => void
  onNotesChange: (id: string, notes: string) => void
  onCopyScript: (text: string) => void
  selected: boolean
  onSelect: (id: string) => void
  auditing: boolean
}

const STATUS_CONFIG: Record<LeadStatus, { label: string; color: string }> = {
  new: { label: 'Nuevo', color: 'bg-gray-100 text-gray-700' },
  contacted: { label: 'Contactado', color: 'bg-blue-100 text-blue-700' },
  qualified: { label: 'Cualificado', color: 'bg-green-100 text-green-700' },
  closed: { label: 'Cerrado', color: 'bg-purple-100 text-purple-700' },
  discarded: { label: 'Descartado', color: 'bg-red-100 text-red-700' },
}

function BoolBadge({ value, label }: { value: boolean | null; label: string }) {
  if (value === null) return <span className="text-gray-300 text-xs">{label}: ?</span>
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded ${value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
      {value ? '✓' : '✗'} {label}
    </span>
  )
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null
  const color = score >= 75 ? 'bg-red-500' : score >= 50 ? 'bg-orange-400' : score >= 25 ? 'bg-yellow-400' : 'bg-green-400'
  return (
    <div className="flex items-center gap-1.5">
      <div className={`${color} text-white text-xs font-bold px-2 py-1 rounded-lg`}>
        {score}/100
      </div>
      <span className="text-xs text-gray-500">oportunidad</span>
    </div>
  )
}

export default function LeadCard({
  lead,
  onAudit,
  onStatusChange,
  onNotesChange,
  onCopyScript,
  selected,
  onSelect,
  auditing,
}: LeadCardProps) {
  const statusCfg = STATUS_CONFIG[lead.status]
  const auditDone = lead.audit_completed_at !== null

  return (
    <div className={`bg-white rounded-xl border ${selected ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100'} shadow-sm p-4 transition-all`}>
      {/* Header */}
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onSelect(lead.id)}
          className="mt-1 accent-blue-600"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 text-sm leading-tight truncate">{lead.name}</h3>
              {lead.category && (
                <span className="text-xs text-gray-400 capitalize">{lead.category.replace(/_/g, ' ')}</span>
              )}
            </div>
            <select
              value={lead.status}
              onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
              className={`text-xs px-2 py-1 rounded-lg border-0 font-medium cursor-pointer ${statusCfg.color}`}
            >
              {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                <option key={val} value={val}>{cfg.label}</option>
              ))}
            </select>
          </div>

          {/* Basic info */}
          <div className="mt-2 space-y-0.5">
            {lead.address && (
              <p className="text-xs text-gray-500 truncate">📍 {lead.address}</p>
            )}
            {lead.phone && (
              <a href={`tel:${lead.phone}`} className="text-xs text-gray-500 hover:text-blue-600 transition-colors">
                📞 {lead.phone}
              </a>
            )}
            {lead.rating && (
              <p className="text-xs text-gray-500">
                ⭐ {lead.rating} ({lead.review_count} reseñas)
              </p>
            )}
            {lead.website_url ? (
              <a
                href={lead.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline truncate block"
              >
                🌐 {lead.website_url.replace(/^https?:\/\//, '')}
              </a>
            ) : (
              <p className="text-xs text-red-500 font-medium">🌐 Sin página web</p>
            )}
          </div>
        </div>
      </div>

      {/* Audit results */}
      {auditDone && (
        <div className="mt-3 pt-3 border-t border-gray-50">
          <div className="flex items-center justify-between mb-2">
            <ScoreBadge score={lead.opportunity_score} />
            {lead.maps_url && (
              <a href={lead.maps_url} target="_blank" rel="noopener noreferrer"
                className="text-xs text-gray-400 hover:text-gray-600">
                Ver en Maps →
              </a>
            )}
          </div>

          <div className="flex flex-wrap gap-1 mb-3">
            <BoolBadge value={lead.has_ssl} label="SSL" />
            <BoolBadge value={lead.is_responsive} label="Responsive" />
            <BoolBadge value={lead.has_meta_pixel} label="Pixel" />
            <BoolBadge value={lead.has_instagram} label="Instagram" />
            <BoolBadge value={lead.has_facebook} label="Facebook" />
            <BoolBadge value={lead.gbp_optimized} label="GBP" />
          </div>

          {lead.weaknesses && lead.weaknesses.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-medium text-gray-600 mb-1">Carencias:</p>
              <ul className="space-y-0.5">
                {lead.weaknesses.map((w, i) => (
                  <li key={i} className="text-xs text-red-600 flex items-start gap-1">
                    <span className="mt-0.5">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {lead.sales_hook && (
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs font-medium text-blue-700 mb-1">Script de venta:</p>
              <p className="text-xs text-blue-800 leading-relaxed">{lead.sales_hook}</p>
              <button
                onClick={() => onCopyScript(lead.sales_hook!)}
                className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Copiar script →
              </button>
            </div>
          )}

        </div>
      )}

      {/* Notes */}
      <div className="mt-3">
        <textarea
          value={lead.notes || ''}
          onChange={(e) => onNotesChange(lead.id, e.target.value)}
          placeholder="Notas: nombre del contacto, próximo paso..."
          rows={2}
          className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 placeholder-gray-300"
        />
      </div>

      {/* Actions */}
      <div className="mt-2 flex gap-2">
        {!auditDone && (
          <button
            onClick={() => onAudit(lead)}
            disabled={auditing}
            className="flex-1 text-xs bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 rounded-lg transition-colors"
          >
            {auditing ? 'Analizando...' : 'Auditar'}
          </button>
        )}
        {auditDone && (
          <button
            onClick={() => onAudit(lead)}
            disabled={auditing}
            className="flex-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium py-2 rounded-lg transition-colors"
          >
            {auditing ? 'Analizando...' : 'Re-auditar'}
          </button>
        )}
        {lead.maps_url && (
          <a
            href={lead.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors"
          >
            Maps
          </a>
        )}
      </div>
    </div>
  )
}
