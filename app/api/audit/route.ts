import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'
import { AuditResult } from '@/types/lead'

export async function POST(req: NextRequest) {
  const { url, place_id, rating, review_count } = await req.json()

  if (!url && !place_id) {
    return NextResponse.json({ error: 'url o place_id requerido' }, { status: 400 })
  }

  const result: AuditResult = {
    has_website: false,
    is_responsive: false,
    has_ssl: false,
    page_speed_score: 0,
    has_meta_pixel: false,
    has_gtm: false,
    has_instagram: false,
    has_facebook: false,
    has_tiktok: false,
    gbp_optimized: false,
    gbp_has_photos: false,
    gbp_recent_reviews: false,
  }

  // GBP heuristics from Places data
  result.gbp_has_photos = false
  result.gbp_recent_reviews = review_count != null && review_count > 5
  result.gbp_optimized = rating != null && rating >= 4.0 && review_count > 10

  if (!url) {
    return NextResponse.json(result)
  }

  result.has_website = true

  // SSL check
  result.has_ssl = url.startsWith('https://')

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GDICityHubBot/1.0)',
      },
    }).catch(() => null)

    clearTimeout(timeout)

    if (!response || !response.ok) {
      return NextResponse.json(result)
    }

    const html = await response.text()
    const $ = cheerio.load(html)

    // Responsive check — viewport meta tag
    const viewportMeta = $('meta[name="viewport"]').attr('content') || ''
    result.is_responsive = viewportMeta.includes('width=device-width')

    const fullHtml = html.toLowerCase()

    // Meta Pixel detection
    result.has_meta_pixel =
      fullHtml.includes('fbq(') ||
      fullHtml.includes('facebook.net/en_us/fbevents') ||
      fullHtml.includes('connect.facebook.net')

    // Google Tag Manager
    result.has_gtm =
      fullHtml.includes('gtm-') ||
      fullHtml.includes('googletagmanager.com')

    // Social media links
    const allLinks = $('a[href]')
      .map((_, el) => $(el).attr('href') || '')
      .get()
      .join(' ')

    result.has_instagram =
      allLinks.includes('instagram.com') || fullHtml.includes('instagram.com')
    result.has_facebook =
      allLinks.includes('facebook.com') || fullHtml.includes('facebook.com/') && !fullHtml.includes('connect.facebook')
    result.has_tiktok =
      allLinks.includes('tiktok.com') || fullHtml.includes('tiktok.com')

    // Page speed score heuristic based on HTML size and scripts
    const scripts = $('script[src]').length
    const htmlKb = html.length / 1024
    result.page_speed_score = calculateSpeedScore(htmlKb, scripts, result.has_ssl)

  } catch {
    // Fetch failed — website exists but unreachable/blocked
    result.has_website = true
  }

  return NextResponse.json(result)
}

function calculateSpeedScore(htmlKb: number, externalScripts: number, hasSSL: boolean): number {
  let score = 100
  if (htmlKb > 200) score -= 20
  else if (htmlKb > 100) score -= 10
  if (externalScripts > 15) score -= 25
  else if (externalScripts > 8) score -= 15
  else if (externalScripts > 4) score -= 5
  if (!hasSSL) score -= 15
  return Math.max(0, Math.min(100, score))
}
