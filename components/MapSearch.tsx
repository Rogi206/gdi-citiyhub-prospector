'use client'

import { useState } from 'react'
import { PlaceResult } from '@/types/lead'

const SECTORES = [
  { label: 'Todos los sectores', value: '' },
  { label: 'Restaurantes y bares', value: 'restaurante bar' },
  { label: 'Peluquerías y belleza', value: 'peluquería salón de belleza' },
  { label: 'Hoteles y alojamiento', value: 'hotel alojamiento' },
  { label: 'Fontaneros y reformas', value: 'fontanero reformas construcción' },
  { label: 'Clínicas y médicos', value: 'clínica médico dentista' },
  { label: 'Gimnasios', value: 'gimnasio fitness' },
  { label: 'Tiendas y comercios', value: 'tienda comercio' },
  { label: 'Abogados y gestorías', value: 'abogado gestoría asesoría' },
  { label: 'Inmobiliarias', value: 'inmobiliaria' },
  { label: 'Talleres mecánicos', value: 'taller mecánico' },
  { label: 'Farmacias', value: 'farmacia' },
  { label: 'Supermercados', value: 'supermercado alimentación' },
  { label: 'Academias y formación', value: 'academia formación clases' },
  { label: 'Otro (escribir)', value: 'custom' },
]

interface MapSearchProps {
  onResults: (results: PlaceResult[]) => void
  onLoading: (loading: boolean) => void
}

export default function MapSearch({ onResults, onLoading }: MapSearchProps) {
  const [address, setAddress] = useState('')
  const [radius, setRadius] = useState(1000)
  const [selectedSector, setSelectedSector] = useState('')
  const [customKeyword, setCustomKeyword] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [coordsLabel, setCoordsLabel] = useState('')
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)

  const geocode = async (addr: string) => {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(addr)}&language=es&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
    const res = await fetch(url)
    const data = await res.json()
    if (data.results?.[0]) {
      const loc = data.results[0].geometry.location
      return { lat: loc.lat, lng: loc.lng, label: data.results[0].formatted_address }
    }
    return null
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setCoordsLabel(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`)
        setAddress('')
      },
      () => setError('No se pudo obtener tu ubicación')
    )
  }

  const search = async () => {
    setError('')
    let searchCoords = coords

    if (!searchCoords && address) {
      setSearching(true)
      const geo = await geocode(address)
      if (!geo) {
        setError('No se encontró la dirección. Prueba con otra.')
        setSearching(false)
        return
      }
      setCoords({ lat: geo.lat, lng: geo.lng })
      setCoordsLabel(geo.label)
      searchCoords = { lat: geo.lat, lng: geo.lng }
    }

    if (!searchCoords) {
      setError('Introduce una dirección o usa tu ubicación actual')
      return
    }

    onLoading(true)
    setSearching(true)

    try {
      const activeKeyword = selectedSector === 'custom' ? customKeyword : selectedSector
      const params = new URLSearchParams({
        lat: searchCoords.lat.toString(),
        lng: searchCoords.lng.toString(),
        radius: radius.toString(),
        ...(activeKeyword && { keyword: activeKeyword }),
      })

      const res = await fetch(`/api/places?${params}`)
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Error al buscar negocios')
        return
      }

      onResults(data.results || [])
    } catch {
      setError('Error de conexión. Verifica tu API key de Google.')
    } finally {
      onLoading(false)
      setSearching(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Buscar negocios por zona</h2>

      <div className="space-y-4">
        {/* Address input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección o zona</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && search()}
              placeholder="Ej: Calle Mayor 1, Madrid"
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={useMyLocation}
              title="Usar mi ubicación"
              className="px-3 py-2.5 bg-gray-100 rounded-lg border border-gray-300 hover:bg-gray-200 transition-colors text-gray-600 text-sm"
            >
              📍
            </button>
          </div>
          {coordsLabel && (
            <p className="mt-1 text-xs text-green-600">Ubicación: {coordsLabel}</p>
          )}
        </div>

        {/* Sector dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de negocio <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {SECTORES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {selectedSector === 'custom' && (
            <input
              type="text"
              value={customKeyword}
              onChange={(e) => setCustomKeyword(e.target.value)}
              placeholder="Ej: joyería, clínica veterinaria..."
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>

        {/* Radius */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Radio de búsqueda: <span className="text-blue-600 font-semibold">{(radius / 1000).toFixed(1)} km</span>
          </label>
          <input
            type="range"
            min={200}
            max={5000}
            step={200}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>200m</span>
            <span>5 km</span>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
        )}

        <button
          onClick={search}
          disabled={searching}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition-colors text-sm"
        >
          {searching ? 'Buscando...' : 'Buscar negocios'}
        </button>
      </div>
    </div>
  )
}
