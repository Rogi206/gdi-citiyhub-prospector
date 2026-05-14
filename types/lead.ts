export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'closed' | 'discarded'

export interface Lead {
  id: string
  user_id: string

  // Google Places data
  place_id: string
  name: string
  address: string | null
  phone: string | null
  category: string | null
  rating: number | null
  review_count: number | null
  website_url: string | null
  maps_url: string | null
  latitude: number | null
  longitude: number | null

  // Digital audit
  has_website: boolean | null
  is_responsive: boolean | null
  has_ssl: boolean | null
  page_speed_score: number | null
  has_meta_pixel: boolean | null
  has_gtm: boolean | null
  has_instagram: boolean | null
  has_facebook: boolean | null
  has_tiktok: boolean | null
  gbp_optimized: boolean | null
  gbp_has_photos: boolean | null
  gbp_recent_reviews: boolean | null

  // AI analysis
  weaknesses: string[] | null
  sales_hook: string | null
  opportunity_score: number | null

  // Meta
  status: LeadStatus
  notes: string | null
  audit_completed_at: string | null
  created_at: string
}

export interface PlaceResult {
  place_id: string
  name: string
  address: string
  phone?: string
  category?: string
  rating?: number
  review_count?: number
  website_url?: string
  maps_url?: string
  latitude: number
  longitude: number
}

export interface AuditResult {
  has_website: boolean
  is_responsive: boolean
  has_ssl: boolean
  page_speed_score: number
  has_meta_pixel: boolean
  has_gtm: boolean
  has_instagram: boolean
  has_facebook: boolean
  has_tiktok: boolean
  gbp_optimized: boolean
  gbp_has_photos: boolean
  gbp_recent_reviews: boolean
}

export interface AIAnalysis {
  weaknesses: string[]
  opportunity_score: number
  sales_hook: string
}

export interface SearchParams {
  lat: number
  lng: number
  radius: number
  keyword?: string
}
