import { NextRequest, NextResponse } from 'next/server'
import { PlaceResult } from '@/types/lead'

const PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY!
const PLACES_BASE = 'https://maps.googleapis.com/maps/api/place'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const radius = searchParams.get('radius') || '1000'
  const keyword = searchParams.get('keyword') || ''
  const pagetoken = searchParams.get('pagetoken') || ''

  if (!lat || !lng) {
    return NextResponse.json({ error: 'lat y lng son requeridos' }, { status: 400 })
  }

  try {
    let url = `${PLACES_BASE}/nearbysearch/json?location=${lat},${lng}&radius=${radius}&language=es&key=${PLACES_API_KEY}`
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`
    if (pagetoken) url += `&pagetoken=${pagetoken}`

    const response = await fetch(url)
    const data = await response.json()

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return NextResponse.json({ error: data.status, message: data.error_message }, { status: 400 })
    }

    const results: PlaceResult[] = await Promise.all(
      (data.results || []).map(async (place: GooglePlace) => {
        const details = await getPlaceDetails(place.place_id)
        return {
          place_id: place.place_id,
          name: place.name,
          address: place.vicinity || details.formatted_address || '',
          phone: details.formatted_phone_number || null,
          category: place.types?.[0]?.replace(/_/g, ' ') || null,
          rating: place.rating || null,
          review_count: place.user_ratings_total || null,
          website_url: details.website || null,
          maps_url: `https://maps.google.com/?place_id=${place.place_id}`,
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
        }
      })
    )

    return NextResponse.json({
      results,
      next_page_token: data.next_page_token || null,
      total: results.length,
    })
  } catch (error) {
    console.error('Places API error:', error)
    return NextResponse.json({ error: 'Error al consultar Google Places' }, { status: 500 })
  }
}

async function getPlaceDetails(placeId: string) {
  const fields = 'formatted_phone_number,website,formatted_address'
  const url = `${PLACES_BASE}/details/json?place_id=${placeId}&fields=${fields}&language=es&key=${PLACES_API_KEY}`
  const res = await fetch(url)
  const data = await res.json()
  return data.result || {}
}

interface GooglePlace {
  place_id: string
  name: string
  vicinity?: string
  types?: string[]
  rating?: number
  user_ratings_total?: number
  geometry: { location: { lat: number; lng: number } }
}
