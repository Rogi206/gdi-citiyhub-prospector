import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { AIAnalysis, AuditResult, PlaceResult } from '@/types/lead'

export const maxDuration = 60

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SECTOR_CONTEXT: Record<string, string> = {
  restaurant: 'Prioriza: carta digital, reservas online, fotos de platos en Instagram, respuestas a reseñas',
  food: 'Prioriza: carta digital, reservas online, fotos de platos en Instagram, respuestas a reseñas',
  beauty_salon: 'Prioriza: citas online, galería antes/después en Instagram, Google Business completo',
  hair_care: 'Prioriza: citas online, galería antes/después en Instagram, Google Business completo',
  store: 'Prioriza: catálogo web, WhatsApp Business, Google Shopping, presencia en redes',
  shopping_mall: 'Prioriza: catálogo web, WhatsApp Business, Google Shopping, presencia en redes',
  health: 'Prioriza: citas online, formulario de contacto, reseñas verificadas, web profesional',
  doctor: 'Prioriza: citas online, formulario de contacto, reseñas verificadas, web profesional',
  gym: 'Prioriza: tarifas online, horarios, Instagram con contenido de entrenamientos, Google Maps actualizado',
  default: 'Enfócate en las carencias más graves según los datos de auditoría',
}

export async function POST(req: NextRequest) {
  const { place, audit }: { place: PlaceResult; audit: AuditResult } = await req.json()

  const sectorKey = Object.keys(SECTOR_CONTEXT).find(
    (key) => place.category?.toLowerCase().includes(key)
  ) || 'default'
  const sectorHint = SECTOR_CONTEXT[sectorKey]

  const prompt = `Eres un experto en marketing digital y ventas para negocios locales en España.
Analiza los datos de este negocio y genera un diagnóstico comercial preciso.

NEGOCIO:
- Nombre: ${place.name}
- Categoría: ${place.category || 'No especificada'}
- Rating Google: ${place.rating ?? 'Sin datos'} (${place.review_count ?? 0} reseñas)
- Web: ${place.website_url || 'NO TIENE'}

AUDITORÍA DIGITAL:
- ¿Tiene web?: ${audit.has_website ? 'SÍ' : 'NO'}
- ¿Web responsive (adaptada a móvil)?: ${audit.is_responsive ? 'SÍ' : 'NO'}
- ¿Certificado SSL (https)?: ${audit.has_ssl ? 'SÍ' : 'NO'}
- Velocidad estimada de carga: ${audit.page_speed_score}/100
- ¿Meta Pixel instalado?: ${audit.has_meta_pixel ? 'SÍ' : 'NO'}
- ¿Google Tag Manager?: ${audit.has_gtm ? 'SÍ' : 'NO'}
- ¿Instagram vinculado?: ${audit.has_instagram ? 'SÍ' : 'NO'}
- ¿Facebook vinculado?: ${audit.has_facebook ? 'SÍ' : 'NO'}
- ¿TikTok vinculado?: ${audit.has_tiktok ? 'SÍ' : 'NO'}
- ¿Google Business optimizado?: ${audit.gbp_optimized ? 'SÍ' : 'NO'}
- ¿Reseñas recientes activas?: ${audit.gbp_recent_reviews ? 'SÍ' : 'NO'}

SECTOR: ${sectorHint}

INSTRUCCIONES:
1. Lista las 3-5 carencias MÁS CRÍTICAS para este negocio específico (frases cortas, directas, en español)
2. Calcula un OPPORTUNITY SCORE del 0-100 (100 = necesita todo urgentemente, 0 = ya lo tiene todo)
3. Escribe un gancho de venta de 3-4 frases, como si fueras un consultor llamando por teléfono hoy mismo. Menciona el nombre del negocio, sé específico con sus carencias, y propón una reunión.

RESPONDE ÚNICAMENTE en este JSON (sin markdown, sin explicaciones):
{
  "weaknesses": ["carencia 1", "carencia 2", "carencia 3"],
  "opportunity_score": 75,
  "sales_hook": "Hola, llamo de GDI CityHub..."
}`

  let message
  try {
    message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: `Claude error: ${msg}` }, { status: 500 })
  }

  const raw = message.content[0].type === 'text' ? message.content[0].text : ''
  const jsonMatch = raw.match(/\{[\s\S]*\}/)

  if (!jsonMatch) {
    return NextResponse.json({ error: `Parse error. Raw: ${raw.slice(0, 200)}` }, { status: 500 })
  }

  const analysis: AIAnalysis = JSON.parse(jsonMatch[0])
  return NextResponse.json(analysis)
}
