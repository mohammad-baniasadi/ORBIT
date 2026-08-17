/**
 * NASA public data service.
 *
 * - APOD (Astronomy Picture of the Day) is fetched from api.nasa.gov.
 * - VITE_NASA_API_KEY is optional. Without a key the module serves a bundled
 *   demo entry so the UI always renders something on-brand.
 * - Any fetch failure (network, rate limit, bad response) falls back to the
 *   demo entry with `demo: true`, so the app never hard-fails.
 */

const API_KEY = import.meta.env.VITE_NASA_API_KEY || ''
const APOD_ENDPOINT = 'https://api.nasa.gov/planetary/apod'

const DEMO_APOD = {
  title: 'A Pale Blue Dot Revisited',
  date: '2026-01-01',
  mediaType: 'image',
  url: '/images/apod-demo.svg',
  hdUrl: '/images/apod-demo.svg',
  explanation:
    'Demo feed — no NASA API key configured yet. Add VITE_NASA_API_KEY to your environment to pull the real Astronomy Picture of the Day from api.nasa.gov.',
  copyright: 'ORBIT (demo)',
  demo: true,
}

function normalizeApod(data) {
  if (!data || typeof data !== 'object') throw new Error('Empty APOD payload')
  return {
    title: data.title || 'Untitled',
    date: data.date || '',
    mediaType: data.media_type || 'image',
    url: data.url || '',
    hdUrl: data.hdurl || data.url || '',
    explanation: data.explanation || '',
    copyright: data.copyright || '',
    demo: false,
  }
}

/**
 * Fetch the Astronomy Picture of the Day.
 * @returns {Promise<import('../types').Apod>} Normalized APOD entry.
 */
export async function fetchApod() {
  if (!API_KEY) return { ...DEMO_APOD }

  try {
    const params = new URLSearchParams({ api_key: API_KEY })
    const response = await fetch(`${APOD_ENDPOINT}?${params}`, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) {
      if (response.status === 429) {
        console.warn('[nasaApi] APOD rate limited (429), serving demo entry.')
      } else {
        console.warn(`[nasaApi] APOD responded ${response.status}, serving demo entry.`)
      }
      return { ...DEMO_APOD }
    }
    const data = await response.json()
    return normalizeApod(data)
  } catch (error) {
    console.error('[nasaApi] APOD fetch failed, serving demo entry:', error)
    return { ...DEMO_APOD }
  }
}