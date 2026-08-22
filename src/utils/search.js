// Multilingual search helpers.
//
// normalizeSearchText() folds text so that searches behave consistently across
// every language the site ships: NFC/NFKC folding, case folding, Persian/Arabic
// letter-variant normalization (yeh/kaf/alef/teh-marbuta), diacritic stripping,
// tatweel/ZWNJ removal and punctuation/symbol dropping. It keeps letters and
// numbers only, so a query like "مریخ" or "titán" or "Ｈａｌｌ" all match.
//
// buildSearchIndex() turns a list of records into a Map of id -> normalized
// haystack (from a getText() accessor). searchIndex() returns the ids whose
// haystack contains the normalized query (exact or partial, per token phrase).

const YEHS = '[\u0649\u06CC\u06D0\u0626]' // alef maksura, Persian yeh, Pashto ye, yeh-hamza
const ALEFS = '[\u0622\u0623\u0625\u0671]' // alef madda / hamza-above / hamza-below / wasla
const DIACRITICS =
  /[\u0300-\u036f\u064B-\u0652\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g
const TATWEEL = /\u0640/g
const ZWNJ = /\u200C/g
const NON_LETTER = /[^\p{L}\p{N}\s]+/gu

export function normalizeSearchText(value) {
  if (value == null) return ''
  let text = String(value).normalize('NFKC').toLowerCase()
  text = text.replace(new RegExp(YEHS, 'g'), '\u064A') // → Arabic yeh
  text = text.replace(/\u06A9/g, '\u0643') // Persian keheh → Arabic kaf
  text = text.replace(new RegExp(ALEFS, 'g'), '\u0627') // → alef
  text = text.replace(/\u0629/g, '\u0647') // teh marbuta → heh
  text = text.replace(TATWEEL, '')
  text = text.replace(ZWNJ, '')
  text = text.replace(DIACRITICS, '')
  text = text.replace(NON_LETTER, ' ')
  return text.replace(/\s+/g, ' ').trim()
}

export function buildSearchIndex(items, getText) {
  const index = new Map()
  for (const item of items) {
    if (item == null || item.id == null) continue
    const raw = getText(item)
    const haystack = Array.isArray(raw) ? raw.join(' ') : raw
    index.set(item.id, normalizeSearchText(haystack))
  }
  return index
}

export function searchIndex(index, query) {
  const q = normalizeSearchText(query)
  if (!q) return [...index.keys()]
  const matches = []
  for (const [id, haystack] of index) {
    if (haystack.includes(q)) matches.push(id)
  }
  return matches
}