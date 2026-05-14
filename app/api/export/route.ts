import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import { Lead } from '@/types/lead'

const BOOL = (v: boolean | null) => {
  if (v === null) return 'Sin datos'
  return v ? 'SÍ' : 'NO'
}

export async function POST(req: NextRequest) {
  const { leads }: { leads: Lead[] } = await req.json()

  if (!leads || leads.length === 0) {
    return NextResponse.json({ error: 'No hay leads para exportar' }, { status: 400 })
  }

  const rows = leads.map((lead) => ({
    'Nombre': lead.name,
    'Categoría': lead.category || '',
    'Dirección': lead.address || '',
    'Teléfono': lead.phone || '',
    'Web': lead.website_url || 'Sin web',
    'Rating Google': lead.rating ?? '',
    'Nº Reseñas': lead.review_count ?? '',
    'SSL (https)': BOOL(lead.has_ssl),
    'Web Responsive': BOOL(lead.is_responsive),
    'Velocidad Web (0-100)': lead.page_speed_score ?? '',
    'Meta Pixel': BOOL(lead.has_meta_pixel),
    'Google Tag Manager': BOOL(lead.has_gtm),
    'Instagram': BOOL(lead.has_instagram),
    'Facebook': BOOL(lead.has_facebook),
    'TikTok': BOOL(lead.has_tiktok),
    'Google Business Optimizado': BOOL(lead.gbp_optimized),
    'Reseñas Recientes': BOOL(lead.gbp_recent_reviews),
    'Carencias Detectadas': (lead.weaknesses || []).join(' | '),
    'Puntuación Oportunidad (0-100)': lead.opportunity_score ?? '',
    'Script de Venta': lead.sales_hook || '',
    'Estado': lead.status,
    'Notas': lead.notes || '',
    'Fecha Auditoría': lead.audit_completed_at
      ? new Date(lead.audit_completed_at).toLocaleDateString('es-ES')
      : '',
    'Google Maps': lead.maps_url || '',
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads')

  // Column widths
  worksheet['!cols'] = [
    { wch: 30 }, { wch: 20 }, { wch: 40 }, { wch: 16 }, { wch: 35 },
    { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 14 }, { wch: 18 },
    { wch: 12 }, { wch: 18 }, { wch: 10 }, { wch: 10 }, { wch: 10 },
    { wch: 24 }, { wch: 18 }, { wch: 60 }, { wch: 26 }, { wch: 80 },
    { wch: 12 }, { wch: 30 }, { wch: 16 }, { wch: 45 },
  ]

  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="prospectos-gdi-${Date.now()}.xlsx"`,
    },
  })
}
