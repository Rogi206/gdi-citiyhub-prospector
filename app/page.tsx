'use client'

import { useState, useCallback, useEffect } from 'react'
import MapSearch from '@/components/MapSearch'
import LeadCard from '@/components/LeadCard'
import StatsBar from '@/components/StatsBar'
import ExportButton from '@/components/ExportButton'
import { Lead, LeadStatus, PlaceResult } from '@/types/lead'

const DEMO_LEAD: Lead = {
  id: 'demo-1',
  user_id: 'demo',
  place_id: 'demo-1',
  name: 'Bar El Rincón de Juan',
  category: 'restaurant',
  address: 'Calle Mayor 12, Laredo, Cantabria',
  phone: '+34 942 600 100',
  rating: 3.8,
  review_count: 24,
  website_url: null,
  maps_url: 'https://maps.google.com',
  latitude: 43.4,
  longitude: -3.4,
  has_website: false,
  is_responsive: false,
  has_ssl: false,
  page_speed_score: null,
  has_meta_pixel: false,
  has_gtm: false,
  has_instagram: false,
  has_facebook: true,
  has_tiktok: false,
  gbp_optimized: false,
  gbp_has_photos: false,
  gbp_recent_reviews: false,
  weaknesses: [
    'Sin página web propia',
    'Sin presencia en Instagram',
    'Google Business desactualizado',
  ],
  sales_hook:
    'Hola, llamo de GDI CityHub. He revisado Bar El Rincón de Juan en Google y vi que no tienen web propia ni Instagram activo. Hoy el 80% de los clientes buscan restaurantes desde el móvil antes de ir. En 2 semanas podemos tenerlo solucionado. ¿Tiene 10 minutos esta semana?',
  opportunity_score: 88,
  status: 'new',
  notes: null,
  audit_completed_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
}

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([DEMO_LEAD])
  const [loading, setLoading] = useState(false)
  const [auditingIds, setAuditingIds] = useState<Set<string>>(new Set())
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [filterStatus, setFilterStatus] = useState<LeadStatus | 'all'>('all')
  const [sortBy, setSortBy] = useState<'score' | 'name' | 'rating'>('score')
  const [toast, setToast] = useState('')

  useEffect(() => {
    fetch('/api/leads')
      .then((res) => res.json())
      .then((data) => {
        if (data.leads && data.leads.length > 0) {
          setLeads(data.leads)
        }
      })
      .catch(() => {})
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const handleResults = useCallback(async (results: PlaceResult[]) => {
    const newLeads: Lead[] = results.map((r) => ({
      id: r.place_id,
      user_id: 'local',
      place_id: r.place_id,
      name: r.name,
      address: r.address,
      phone: r.phone || null,
      category: r.category || null,
      rating: r.rating || null,
      review_count: r.review_count || null,
      website_url: r.website_url || null,
      maps_url: r.maps_url || null,
      latitude: r.latitude,
      longitude: r.longitude,
      has_website: null,
      is_responsive: null,
      has_ssl: null,
      page_speed_score: null,
      has_meta_pixel: null,
      has_gtm: null,
      has_instagram: null,
      has_facebook: null,
      has_tiktok: null,
      gbp_optimized: null,
      gbp_has_photos: null,
      gbp_recent_reviews: null,
      weaknesses: null,
      sales_hook: null,
      opportunity_score: null,
      status: 'new',
      notes: null,
      audit_completed_at: null,
      created_at: new Date().toISOString(),
    }))

    setLeads((prev) => {
      const existingIds = new Set(prev.map((l) => l.place_id))
      const fresh = newLeads.filter((l) => !existingIds.has(l.place_id))
      return [
        ...prev.filter((l) => l.id !== 'demo-1'),
        ...fresh,
        ...prev.filter((l) => existingIds.has(l.place_id) && l.id !== 'demo-1'),
      ]
    })

    showToast(`${results.length} negocios encontrados`)
  }, [])

  const auditLead = async (lead: Lead) => {
    setAuditingIds((prev) => new Set(prev).add(lead.id))

    try {
      const auditRes = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: lead.website_url,
          place_id: lead.place_id,
          rating: lead.rating,
          review_count: lead.review_count,
        }),
      })

      if (!auditRes.ok) throw new Error('Audit failed')
      const audit = await auditRes.json()

      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ place: lead, audit }),
      })

      if (!analyzeRes.ok) {
        const errText = await analyzeRes.text()
        throw new Error(`Analyze failed: ${errText}`)
      }

      const analysis = await analyzeRes.json()

      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? {
                ...l,
                ...audit,
                ...analysis,
                audit_completed_at: new Date().toISOString(),
              }
            : l
        )
      )

      showToast(
        `${lead.name} auditado — Oportunidad: ${analysis?.opportunity_score ?? '?'}/100`
      )
    } catch (err) {
      showToast(`Error: ${err instanceof Error ? err.message : 'desconocido'}`)
    } finally {
      setAuditingIds((prev) => {
        const next = new Set(prev)
        next.delete(lead.id)
        return next
      })
    }
  }

  const auditAll = async () => {
    const unaudited = leads.filter((l) => !l.audit_completed_at)
    showToast(`Auditando ${unaudited.length} negocios en paralelo...`)
    await Promise.allSettled(unaudited.map((l) => auditLead(l)))
    showToast('Auditoría completada')
  }

  const handleStatusChange = (id: string, status: LeadStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
  }

  const handleNotesChange = (id: string, notes: string) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, notes } : l)))
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const selectAll = () => setSelectedIds(filteredLeads.map((l) => l.id))

  const copyScript = (text: string) => {
    navigator.clipboard.writeText(text)
    showToast('Script copiado al portapapeles')
  }

  const filteredLeads = leads
    .filter((l) => filterStatus === 'all' || l.status === filterStatus)
    .sort((a, b) => {
      if (sortBy === 'score') return (b.opportunity_score ?? 0) - (a.opportunity_score ?? 0)
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0)
      return 0
    })

  const unauditedCount = leads.filter((l) => !l.audit_completed_at).length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">GDI CityHub Prospector</h1>
            <p className="text-xs text-gray-500">Identifica y analiza negocios locales</p>
          </div>
          <ExportButton leads={filteredLeads} selectedIds={selectedIds} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <StatsBar leads={leads} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Search panel */}
          <div className="lg:col-span-1 space-y-4">
            <MapSearch onResults={handleResults} onLoading={setLoading} />

            {unauditedCount > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-semibold text-orange-600">{unauditedCount}</span> negocios
                  sin auditar
                </p>
                <button
                  onClick={auditAll}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
                >
                  Auditar todos con IA
                </button>
              </div>
            )}

            <div className="bg-blue-50 rounded-xl p-4 text-xs text-blue-700 space-y-1">
              <p className="font-semibold">Cómo funciona:</p>
              <p>1. Busca negocios por zona o dirección</p>
              <p>2. Haz clic en "Auditar" para analizar su presencia digital</p>
              <p>3. La IA genera el script de venta personalizado</p>
              <p>4. Exporta a Excel para tu equipo</p>
            </div>
          </div>

          {/* Right: Leads list */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as LeadStatus | 'all')}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
              >
                <option value="all">Todos los estados</option>
                <option value="new">Nuevos</option>
                <option value="contacted">Contactados</option>
                <option value="qualified">Cualificados</option>
                <option value="closed">Cerrados</option>
                <option value="discarded">Descartados</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'score' | 'name' | 'rating')}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
              >
                <option value="score">Por oportunidad</option>
                <option value="rating">Por rating</option>
                <option value="name">Por nombre</option>
              </select>

              <button
                onClick={selectAll}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Seleccionar todos
              </button>

              {selectedIds.length > 0 && (
                <button
                  onClick={() => setSelectedIds([])}
                  className="text-sm text-gray-400 hover:text-gray-600"
                >
                  Limpiar
                </button>
              )}

              <span className="text-sm text-gray-400 ml-auto">{filteredLeads.length} negocios</span>
            </div>

            {/* Loading */}
            {loading && (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-3 animate-spin inline-block">⟳</div>
                <p className="text-sm">Buscando negocios...</p>
              </div>
            )}

            {/* Empty state */}
            {!loading && filteredLeads.length === 0 && (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <p className="text-4xl mb-3">🗺️</p>
                <p className="text-gray-500 text-sm">
                  Introduce una zona y haz clic en "Buscar negocios"
                </p>
              </div>
            )}

            {/* Leads grid */}
            {!loading && filteredLeads.length > 0 && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredLeads.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    onAudit={auditLead}
                    onStatusChange={handleStatusChange}
                    onNotesChange={handleNotesChange}
                    onCopyScript={copyScript}
                    selected={selectedIds.includes(lead.id)}
                    onSelect={toggleSelect}
                    auditing={auditingIds.has(lead.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  )
}
