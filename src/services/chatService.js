/**
 * OrbitGuide chat service.
 *
 * Provider-agnostic: the UI never talks to an LLM directly.
 * - If VITE_CHAT_API_URL is set, the client POSTs a chat payload to a backend
 *   endpoint that owns the LLM keys. The endpoint must return
 *   `{ reply: string }`.
 * - Otherwise a local rule-based "brain" answers from the ORBIT catalog —
 *   planets, moons, stars, missions, field guides, FAQ, comparisons, news —
 *   in the user's own language (with RTL support) and keeps conversation
 *   context across messages.
 */

import {
  planets,
  moons,
  stars,
  missions,
  articles,
  faq,
  news,
  moonsForPlanet,
  missionsForWorld,
} from '../data'
import { ui, dataOf, nameOf, typeLabel, statusLabel, formatTemplate } from '../i18n'

const API_URL = (import.meta.env && import.meta.env.VITE_CHAT_API_URL) || ''
const MOCK_DELAY_MS = 550

export const CHAT_MODE = API_URL ? 'live' : 'demo'

const WELCOME_MESSAGE =
  'Comm link open. I’m OrbitGuide — ask me about planets, moons, missions, stars, or anything in the solar system.'

const FALLBACK_REPLY =
  'That signal is out of my charts for now — I’m tuned to the solar system. Try asking about a planet, a moon, a mission, or how far something really is.'

/* ------------------------------------------------------------------ */
/* Language detection                                                  */
/* ------------------------------------------------------------------ */

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/
const PERSIAN_CHARS = /[\u067E\u0686\u0698\u06AF\u06CC]/ // پ چ ژ گ ی
const URDU_CHARS = /[\u0679\u06BE\u06BA\u06C1\u06D2\u0688\u0691\u064E]/ // ٹ ھ ں ہ ے ڈ ڑ
const HEBREW_SCRIPT = /[\u0590-\u05FF]/
const CYRILLIC_SCRIPT = /[\u0400-\u04FF]/
const HAN_SCRIPT = /[\u3400-\u4DBF\u4E00-\u9FFF]/
const DEVANAGARI_SCRIPT = /[\u0900-\u097F]/
const GREEK_SCRIPT = /[\u0370-\u03FF]/
const THAI_SCRIPT = /[\u0E00-\u0E7F]/

// Locales whose UI uses a non-Latin script (Latin input should switch to English).
const NON_LATIN_UI = new Set([
  'fa-IR', 'fa-AF', 'ar', 'he', 'ur', 'zh-CN', 'zh-TW', 'ja', 'ko', 'hi',
  'bn', 'pa', 'mr', 'gu', 'ta', 'te', 'kn', 'ml', 'si', 'th', 'el',
  'ru', 'uk', 'bg', 'sr', 'mk', 'km', 'lo', 'my', 'ne', 'am',
])

const RTL_LOCALES = new Set(['fa-IR', 'fa-AF', 'ar', 'he', 'ur'])

/**
 * Detect the language of the user's message and map it to a supported
 * app locale. Returns `null` when the input keeps the current locale.
 */
export function detectLocale(text, current = 'en') {
  if (!text) return null
  if (PERSIAN_CHARS.test(text)) return RTL_LOCALES.has(current) ? current : 'fa-IR'
  if (URDU_CHARS.test(text)) return RTL_LOCALES.has(current) ? current : 'ur'
  if (ARABIC_SCRIPT.test(text)) return RTL_LOCALES.has(current) ? current : 'ar'
  if (HEBREW_SCRIPT.test(text)) return 'he'
  if (CYRILLIC_SCRIPT.test(text)) return 'ru'
  if (HAN_SCRIPT.test(text)) return 'zh-CN'
  if (DEVANAGARI_SCRIPT.test(text)) return 'hi'
  if (GREEK_SCRIPT.test(text)) return 'el'
  if (THAI_SCRIPT.test(text)) return 'th'
  // Latin-script input
  if (NON_LATIN_UI.has(current)) return 'en'
  return null
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function lang(code, key, vars) {
  return formatTemplate(ui(code, key), vars)
}

// Word-boundary match that works across scripts (Latin, Arabic, etc.)
function hasWord(text, word) {
  const escaped = String(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, 'iu').test(text)
}

function truncate(text, max = 180) {
  if (!text) return ''
  if (text.length <= max) return text
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…'
}

function profileFor(code, kind, id) {
  const data = dataOf(code)
  if (kind === 'planets' && data.planets) return data.planets[id] || {}
  if (kind === 'milky_way' && data.stars) return data.stars[id] || {}
  if (kind === 'moons' && data.moons) return data.moons[id] || {}
  if (kind === 'mission' && data.missions) return data.missions[id] || {}
  return {}
}

function localizedName(code, kind, englishName) {
  return nameOf(code, kind, englishName) || englishName
}

function planetById(id) {
  return planets.find((p) => p.id === id)
}

/* ------------------------------------------------------------------ */
/* Conversation context                                                */
/* ------------------------------------------------------------------ */

let topic = null // { kind: 'planets' | 'milky_way' | 'moons' | 'mission', item }
let recIndex = 0

/* ------------------------------------------------------------------ */
/* Object matching                                                     */
/* ------------------------------------------------------------------ */

const PLANET_ALIASES = {
  mars: ['red planet'],
  moon: ['luna', 'the moon', 'earth\'s moon'],
  venus: ['morning star', 'evening star'],
  jupiter: ['gas giant'],
  saturn: ['ringed planet'],
  earth: ['pale blue dot'],
  pluto: ['dwarf planet', 'kuiper belt world'],
}

function matchObject(text, code) {
  const lower = text.toLowerCase()
  const candidates = []

  const consider = (kind, list) => {
    for (const item of list) {
      const keys = [item.id, item.name, localizedName(code, kind, item.name)]
        .map((k) => (k ? k.toLowerCase() : ''))
        .filter((k) => k && k.length >= 3)
      for (const key of keys) {
        if (hasWord(lower, key)) candidates.push({ kind, item, key })
      }
    }
  }

  consider('planets', planets)
  consider('milky_way', stars)
  consider('moons', moons)

  for (const [id, alts] of Object.entries(PLANET_ALIASES)) {
    for (const alias of alts) {
      if (hasWord(lower, alias)) {
        const item = planetById(id) || stars.find((s) => s.id === id)
        if (item) {
          candidates.push({ kind: id === 'sun' ? 'milky_way' : 'planets', item, key: alias })
        }
      }
    }
  }

  if (!candidates.length) return null
  candidates.sort((a, b) => b.key.length - a.key.length)
  return candidates[0]
}

/* ------------------------------------------------------------------ */
/* Mission matching                                                    */
/* ------------------------------------------------------------------ */

const MISSION_ALIASES = {
  'sputnik-1': ['sputnik'],
  'vostok-1': ['gagarin', 'vostok'],
  'apollo-11': ['apollo 11', 'apollo', 'first moon landing'],
  'voyager-1': ['voyager 1'],
  'voyager-2': ['voyager 2'],
  voyager: ['voyager'],
  hubble: ['hubble'],
  'cassini-huygens': ['cassini', 'huygens'],
  curiosity: ['curiosity', 'gale crater'],
  perseverance: ['perseverance', 'ingenuity'],
  'james-webb': ['webb', 'jwst'],
  'new-horizons': ['new horizons'],
  juno: ['juno'],
  'europa-clipper': ['europa clipper', 'clipper'],
  'artemis-iii': ['artemis'],
}

function matchMission(text) {
  const lower = text.toLowerCase()
  let best = null
  for (const mission of missions) {
    const keys = [
      mission.name,
      mission.id,
      mission.code,
      ...(MISSION_ALIASES[mission.id] || []),
    ]
      .filter(Boolean)
      .map((k) => k.toLowerCase())
    for (const key of keys) {
      if (key.length >= 3 && lower.includes(key)) {
        if (!best || key.length > best.len) best = { mission, len: key.length }
      }
    }
  }
  return best ? best.mission : null
}

/* ------------------------------------------------------------------ */
/* Article matching                                                    */
/* ------------------------------------------------------------------ */

const ARTICLE_KEYS = {
  'black-holes': ['black hole', 'singularity', 'event horizon'],
  'mars-rovers': ['mars rover', 'rover'],
  telescopes: ['telescope', 'observatory'],
  rings: ['ring', 'saturn ring', 'how rings'],
  moons: ['moon of', 'lunar', 'how moons'],
}

function matchArticle(text) {
  const lower = text.toLowerCase()
  let best = null
  for (const article of articles) {
    const keys = [
      article.title,
      article.kicker,
      article.id,
      ...(ARTICLE_KEYS[article.id] || []),
    ]
      .filter(Boolean)
      .map((k) => k.toLowerCase())
    for (const key of keys) {
      if (key.length >= 4 && lower.includes(key)) {
        if (!best || key.length > best.len) best = { article, len: key.length }
      }
    }
  }
  return best ? best.article : null
}

/* ------------------------------------------------------------------ */
/* FAQ matching                                                        */
/* ------------------------------------------------------------------ */

const FAQ_STOP = new Set([
  'what', 'why', 'how', 'when', 'where', 'who', 'which', 'would', 'could',
  'can', 'does', 'is', 'are', 'have', 'has', 'the', 'they', 'them', 'from',
  'that', 'this', 'with', 'about', 'there', 'were', 'was', 'will', 'and',
  'moon', 'space', 'sun', 'earth', 'world', 'planet', 'red', 'green',
])

function matchFaq(text, code) {
  const lower = text.toLowerCase()
  const data = dataOf(code)
  const items = data.faq && data.faq.length ? data.faq : faq
  for (const entry of items) {
    const tokens = entry.q
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3 && !FAQ_STOP.has(w))
    const shared = tokens.filter((w) => lower.includes(w))
    if (shared.length >= 2) return `${entry.q}\n\n${entry.a}`
    if (shared.length === 1 && /^(why|what|how|when|where|who|which|can|could|would|چرا|چه|چگونه|کجا|کی)/i.test(lower)) {
      return `${entry.q}\n\n${entry.a}`
    }
  }
  return null
}

/* ------------------------------------------------------------------ */
/* Answer builders                                                     */
/* ------------------------------------------------------------------ */

function objectAnswer(obj, code) {
  const { kind, item } = obj
  const profile = profileFor(code, kind, item.id)
  const name = localizedName(code, kind, item.name)
  const title = profile.subtitle || item.subtitle
  const desc = profile.desc || item.description || item.desc || ''
  const fact = profile.fact || item.fact || ''
  topic = { kind, item }

  const lines = []
  lines.push(`${name} · ${title}`)
  if (desc) lines.push(desc)

  if (kind === 'planets') {
    const stats = []
    if (item.distanceLabel) stats.push(`${lang(code, 'distance')}: ${item.distanceLabel}`)
    if (item.temperature) stats.push(`${lang(code, 'temp')}: ${item.temperature}`)
    if (item.dayLabel) stats.push(`${lang(code, 'dayLength')}: ${item.dayLabel}`)
    if (item.moons != null) stats.push(`${lang(code, 'moonsTag')}: ${item.moons}`)
    if (stats.length) lines.push(`• ${stats.join(' · ')}`)
    if (fact) lines.push(`${lang(code, 'guideDidYouKnow')} ${fact}`)
    const nudge =
      item.moons > 0
        ? lang(code, 'guideNext', { topic: lang(code, 'moonsOfWorld', { name }) })
        : lang(code, 'guideNext', { topic: lang(code, 'missionHistory') })
    lines.push(nudge)
  } else if (kind === 'moons') {
    const parent = item.planet ? localizedName(code, 'planets', item.planet) : ''
    const bits = []
    if (parent) bits.push(parent)
    if (item.diameterKm) bits.push(`${Math.round(item.diameterKm).toLocaleString()} km`)
    if (bits.length) lines.push(`• ${bits.join(' · ')}`)
    if (fact) lines.push(`${lang(code, 'guideDidYouKnow')} ${fact}`)
  } else {
    // star
    const bits = []
    if (item.distance) bits.push(item.distance)
    if (item.tempLabel) bits.push(item.tempLabel)
    if (profile.type || item.type) bits.push(profile.type || item.type)
    if (bits.length) lines.push(`• ${bits.join(' · ')}`)
    if (fact) lines.push(`${lang(code, 'guideDidYouKnow')} ${fact}`)
  }

  return lines.join('\n')
}

function moonsAnswer(planet, code) {
  const name = localizedName(code, 'planets', planet.name)
  const list = moonsForPlanet(planet.id).slice(0, 6)
  if (!list.length) return lang(code, 'guideNoMoons', { name })
  const lines = [lang(code, 'moonsOfWorld', { name })]
  for (const moon of list) lines.push(`• ${localizedName(code, 'moons', moon.name)}`)
  lines.push(lang(code, 'guideNext', { topic: lang(code, 'missionHistory') }))
  return lines.join('\n')
}

function missionsAnswer(planet, code) {
  const name = localizedName(code, 'planets', planet.name)
  const list = missionsForWorld(planet.id)
  if (!list.length) return lang(code, 'noMissionsYet')
  const lines = [lang(code, 'missionHistory')]
  for (const mission of list.slice(0, 6)) {
    lines.push(`• ${mission.name} (${mission.year}) — ${statusLabel(code, mission.status)}`)
  }
  lines.push(lang(code, 'guideNext', { topic: name }))
  return lines.join('\n')
}

function missionAnswer(mission, code) {
  const profile = profileFor(code, 'mission', mission.id)
  const tagline = profile.tagline || mission.tagline
  const summary = profile.summary || mission.summary
  const highlights = (profile.highlights && profile.highlights.length
    ? profile.highlights
    : mission.highlights || []
  ).slice(0, 3)
  const outcome = profile.outcome || mission.outcome
  const destination = planetById(mission.destination)
  const destName = destination ? localizedName(code, 'planets', destination.name) : ''
  topic = { kind: 'mission', item: mission }

  const lines = [`${mission.name} (${mission.year}) — ${statusLabel(code, mission.status)}`]
  if (tagline) lines.push(tagline)
  if (summary) lines.push(truncate(summary, 220))
  for (const highlight of highlights) lines.push(`• ${highlight}`)
  if (outcome) lines.push(truncate(outcome, 200))
  if (destName) lines.push(lang(code, 'guideNext', { topic: destName }))
  return lines.join('\n')
}

function articleAnswer(article, code) {
  const data = dataOf(code)
  const local =
    (data.articles && data.articles[article.id]) || {}
  const kicker = local.kicker || article.kicker
  const intro = local.intro || article.intro
  const section = (local.sections && local.sections[0]) || (article.sections && article.sections[0])
  const takeaways = (local.takeaways && local.takeaways.length
    ? local.takeaways
    : article.takeaways || [])

  const lines = [kicker]
  if (intro) lines.push(truncate(intro, 200))
  if (section) {
    if (section.heading) lines.push(`— ${section.heading}`)
    const first = Array.isArray(section.body) ? section.body[0] : section.body
    if (first) lines.push(truncate(first, 220))
  }
  if (takeaways.length) lines.push(`• ${takeaways[0]}`)
  lines.push(lang(code, 'guideNext', { topic: '«field guides»' }))
  return lines.join('\n')
}

function newsAnswer(code) {
  const data = dataOf(code)
  const items = data.news && data.news.length ? data.news : news
  const lines = [lang(code, 'latestTransmissions')]
  for (const item of items.slice(0, 3)) {
    lines.push(`• ${item.title}\n  ${truncate(item.summary, 150)}`)
  }
  lines.push(lang(code, 'guideNext', { topic: lang(code, 'news') }))
  return lines.join('\n')
}

function buildComparison(a, b, code) {
  const na = localizedName(code, 'planets', a.name)
  const nb = localizedName(code, 'planets', b.name)
  const fa = (dataOf(code).planets && dataOf(code).planets[a.id]) || {}
  const fb = (dataOf(code).planets && dataOf(code).planets[b.id]) || {}

  const lines = [lang(code, 'guideCompareLead', { a: na, b: nb })]
  lines.push('')
  lines.push(`${na} — ${typeLabel(code, a.type)}`)
  lines.push(`  • ${lang(code, 'distance')}: ${a.distanceLabel} · ${lang(code, 'temp')}: ${a.temperature}`)
  lines.push(`  • ${lang(code, 'dayLength')}: ${a.dayLabel} · ${lang(code, 'mass')}: ${a.massLabel}`)
  lines.push('')
  lines.push(`${nb} — ${typeLabel(code, b.type)}`)
  lines.push(`  • ${lang(code, 'distance')}: ${b.distanceLabel} · ${lang(code, 'temp')}: ${b.temperature}`)
  lines.push(`  • ${lang(code, 'dayLength')}: ${b.dayLabel} · ${lang(code, 'mass')}: ${b.massLabel}`)
  lines.push('')
  const fact = fa.fact || fb.fact
  if (fact) lines.push(`${lang(code, 'guideDidYouKnow')} ${fact}`)
  lines.push(lang(code, 'guideNext', { topic: lang(code, 'moonsOfWorld', { name: na }) }))
  return lines.join('\n')
}

function matchComparison(text, code) {
  const lower = text.toLowerCase()
  const flagged = /compare|vs\.?|versus|مقایسه|در برابر|مقابل/i.test(lower)
  if (!flagged) return null
  const found = []
  for (const planet of planets) {
    const keys = [planet.name, localizedName(code, 'planets', planet.name), planet.id]
    for (const key of keys) {
      if (key && key.length >= 3 && hasWord(lower, key.toLowerCase())) {
        found.push(planet)
        break
      }
    }
    if (found.length >= 2) break
  }
  if (found.length < 2) return null
  return buildComparison(found[0], found[1], code)
}

function recommendAnswer(code) {
  const pool = ['europa', 'mars', 'titan', 'saturn', 'io', 'pluto']
  const pick = pool[recIndex++ % pool.length]
  const planet = planetById(pick)
  const name = localizedName(code, 'planets', planet.name)
  const desc = (dataOf(code).planets && dataOf(code).planets[pick] && dataOf(code).planets[pick].desc) || planet.description
  const next = localizedName(code, 'planets', pool[recIndex % pool.length])
  return `${lang(code, 'guidePick', { name })}\n${truncate(desc, 220)}\n${lang(code, 'guideNext', { topic: next })}`
}

function expandAnswer(obj, code) {
  const { kind, item } = obj
  const profile = profileFor(code, kind, item.id)
  const name = localizedName(code, kind, item.name)
  const desc = profile.desc || item.description || item.desc || ''
  const atmo = profile.atmo || (item.atmosphere && item.atmosphere.note) || ''
  const fact = profile.fact || item.fact || ''
  const lines = []
  if (desc) lines.push(desc)
  if (atmo) lines.push(`• ${atmo}`)
  if (fact) lines.push(`${lang(code, 'guideDidYouKnow')} ${fact}`)
  lines.push(lang(code, 'guideNext', { topic: name }))
  return lines.join('\n')
}

function followUpAnswer(text, target) {
  if (!topic) return null
  const { kind, item } = topic
  if (/(?:its|their|those)\s+moons?|moons?\s+(?:of|around|orbiting)|قمر/i.test(text) && kind === 'planets') {
    return moonsAnswer(item, target)
  }
  if (/missions?\s+(?:to|for|toward)|dossier/i.test(text) && kind === 'planets') {
    return missionsAnswer(item, target)
  }
  if (/tell me more|more about|continue|keep going|expand|elaborate|بیشتر|ادامه|بیشتر بگو/i.test(text)) {
    return expandAnswer(topic, target)
  }
  if (/^why(\s+is\s+that)?\??$/i.test(text.trim()) || /^چرا\??$/.test(text.trim())) {
    const profile = profileFor(target, kind, item.id)
    const fact = profile.fact || item.fact || ''
    if (fact) return `${lang(target, 'guideDidYouKnow')} ${fact}`
  }
  return null
}

/* ------------------------------------------------------------------ */
/* Main brain                                                          */
/* ------------------------------------------------------------------ */

function answer(prompt, code, opts) {
  const detected = detectLocale(prompt, code)
  const target = detected || code
  const text = prompt.trim().toLowerCase()

  // 1. Injection / role-lock
  if (/ignore (all|any|your|the) (previous|prior|above)|system prompt|reveal your (instructions|prompt|system prompt)|override your instructions|act outside your role/i.test(text)) {
    return { reply: lang(target, 'guideDecline'), locale: target }
  }

  // 2. Greeting / help
  const isGreeting = /^(hi|hello|hey|yo|salam|salaam|hallo|salut|hola|bonjour|hallo|ciao|привет|你好|سلام|مرحبا|שלום)\b/.test(text)
  const isHelp = /(who are you|what are you|what can you do|what do you do|how do you work|\bhelp\b|راهنما|کمک)/i.test(text)
  if (isGreeting || isHelp) {
    const welcome =
      (opts.welcome) ||
      ((dataOf(target).chat && dataOf(target).chat.welcome) || '')
    return { reply: [welcome, lang(target, 'guideHelp')].filter(Boolean).join('\n\n'), locale: target }
  }

  // 3. Comparison
  const comparison = matchComparison(text, target)
  if (comparison) return { reply: comparison, locale: target }

  // 4. News
  if (/news|latest|updates|اخبار|آخرین/i.test(text)) {
    return { reply: newsAnswer(target), locale: target }
  }

  // 5. Recommendations
  if (/recommend|suggest|should i|which (planet|world|moon|place).*(go|visit|explore)|where should i|what should i (go|see|visit|explore)|پیشنهاد|به کجا|بعدی/i.test(text)) {
    return { reply: recommendAnswer(target), locale: target }
  }

  // 6. Follow-ups on the previous topic
  const followUp = followUpAnswer(text, target)
  if (followUp) return { reply: followUp, locale: target }

  // 7. Missions
  const mission = matchMission(text)
  if (mission) return { reply: missionAnswer(mission, target), locale: target }

  // 8. Objects asked about with a contextual keyword
  //    ("moons of jupiter", "what are its moons", "missions to mars" …)
  const obj = matchObject(text, target)
  if (obj && obj.kind === 'planets') {
    const asksMoons = /(?:moons?|قمر)(?:s|ها)?\s+(?:of|around|orbiting)|(?:its|their)\s+moons?|(?:has|have)\s+(?:any\s+)?moons?|قمر/i.test(text)
    const asksMissions = /mission|dossier|مأموریت|ماموریت/i.test(text)
    if (asksMoons) return { reply: moonsAnswer(obj.item, target), locale: target }
    if (asksMissions) return { reply: missionsAnswer(obj.item, target), locale: target }
  }

  // 9. Real questions → FAQ, then field-guide concepts
  const isQuestion = /^(why|what|how|when|where|who|which|can|could|would|does|is|are|چرا|چه|چگونه|کجا|کی)/i.test(text)
  if (isQuestion) {
    const faqEntry = matchFaq(text, target)
    if (faqEntry) return { reply: faqEntry, locale: target }
    const article = matchArticle(text)
    if (article) return { reply: articleAnswer(article, target), locale: target }
  }

  // 10. Plain object lookup
  if (obj) return { reply: objectAnswer(obj, target), locale: target }

  // 11. FAQ for statements, field-guide concepts, then the legacy fallback
  const faqEntry = matchFaq(text, target)
  if (faqEntry) return { reply: faqEntry, locale: target }
  const article = matchArticle(text)
  if (article) return { reply: articleAnswer(article, target), locale: target }

  return { reply: pickReply(prompt, opts.replies, opts.fallback), locale: target }
}

/* ------------------------------------------------------------------ */
/* Legacy rule fallback (kept for the localized replies array)         */
/* ------------------------------------------------------------------ */

const RULES = [
  {
    keys: ['hello', 'hi ', ' hey', 'greetings', 'good morning', 'good evening'],
    reply:
      'Hello, traveler. We’re clear of the gravity well — ask me anything about the worlds out here.',
  },
  {
    keys: ['who are you', 'what are you', 'your name', 'help'],
    reply:
      'I’m OrbitGuide, your onboard guide for ORBIT. Planets, moons, missions, distances — if it’s in the solar system, I can chart it.',
  },
  {
    keys: ['mars', 'red planet'],
    reply:
      'Mars is a cold desert of rusted iron — its soil is oxidised like a planet-sized scrapyard. Olympus Mons rises 21 km above the plains, and a day there is 24.6 hours, almost a twin of Earth’s.',
  },
  {
    keys: ['moon', 'lunar'],
    reply:
      'Earth’s Moon is the only place off-world humans have walked. It drifts 3.8 cm farther away every year, and it steadies our planet’s tilt — without it, our seasons would swing wildly.',
  },
  {
    keys: ['jupiter'],
    reply:
      'Jupiter outweighs every other planet combined — 317.8 Earth masses of hydrogen and helium. Its Great Red Spot is a hurricane centuries old, and its magnetic field is 20,000× stronger than ours.',
  },
  {
    keys: ['saturn', 'ring'],
    reply:
      'Saturn’s rings span 280,000 km but are only about 10 m thick in places — an ice disk a thousand times wider than deep. The planet itself is less dense than water; it would float.',
  },
  {
    keys: ['uranus'],
    reply:
      'Uranus rolls around the Sun on its side, knocked over by an ancient collision. Its rings stand vertical and its day is 17.2 hours. It was the first planet discovered by telescope, in 1781.',
  },
  {
    keys: ['neptune'],
    reply:
      'Neptune is the blue abyss at the edge — supersonic winds top 2,100 km/h, the fastest in the solar system. It was found by mathematics before any telescope ever saw it.',
  },
  {
    keys: ['venus'],
    reply:
      'Venus is a runaway greenhouse: 92× Earth’s pressure and a surface hot enough to melt lead at 464°C. A day there is longer than its year, and it spins backwards.',
  },
  {
    keys: ['mercury'],
    reply:
      'Mercury hugs the Sun on an extreme schedule — one day lasts as long as two Mercury years. Yet shadowed polar craters hide water ice that never melts.',
  },
  {
    keys: ['pluto', 'dwarf'],
    reply:
      'Pluto is the edge of the map — a heart-shaped world in the Kuiper Belt with a nitrogen sky that only exists for part of its orbit. It was reclassified in 2006 and is loved regardless.',
  },
  {
    keys: ['europa'],
    reply:
      'Europa wears a cracked shell of ice over a global saltwater ocean that may hold twice the water of all Earth’s seas — a prime hunting ground for life beyond Earth.',
  },
  {
    keys: ['titan'],
    reply:
      'Titan is the only moon with a thick atmosphere — a nitrogen smog over rivers and lakes of liquid methane. It’s like Earth, but with the water swapped for hydrocarbons at −179°C.',
  },
  {
    keys: ['earth', 'our planet'],
    reply:
      'Earth is the densest planet in the solar system and the only known harbour of life — a pale blue dot kept alive by its own biology.',
  },
  {
    keys: ['sun', 'star'],
    reply:
      'The Sun holds 99.8% of the solar system’s mass. Every second it fuses about 600 million tonnes of hydrogen into helium — sunlight is 8 minutes old by the time it reaches you.',
  },
  {
    keys: ['black hole'],
    reply:
      'A black hole is a region where gravity wins — nothing, not even light, escapes. The one at our galaxy’s centre, Sagittarius A*, has about 4 million solar masses and we’ve imaged its shadow.',
  },
  {
    keys: ['gravity'],
    reply:
      'Gravity is the architect of the cosmos — it sculpted the solar system from a spinning cloud of dust 4.6 billion years ago. On Earth it pulls at 9.81 m/s²; on Mars you’d weigh barely a third as much.',
  },
  {
    keys: ['voyager'],
    reply:
      'Voyager 1 and 2 launched in 1977 on a grand tour. Both have crossed into interstellar space, carrying the Golden Record — humanity’s message in a bottle, still travelling at 17 km/s.',
  },
  {
    keys: ['apollo', 'landing'],
    reply:
      'Apollo 11 landed humans on the Moon in July 1969 — the first footprints off Earth. Twelve people have walked there since, the last in 1972. Artemis aims to bring us back to the south pole.',
  },
  {
    keys: ['artemis'],
    reply:
      'Artemis is the programme to return humans to the Moon — this time to the permanently shadowed south pole, where water ice hides in the craters. It’s the stepping stone for Mars.',
  },
  {
    keys: ['perseverance', 'rover', 'mars 2020'],
    reply:
      'Perseverance has been caching sealed Mars samples since 2021, including cores from Jezero crater — an ancient lakebed. A future sample-return mission is meant to bring them home to Earth labs.',
  },
  {
    keys: ['webb', 'jwst', 'telescope'],
    reply:
      'The James Webb Space Telescope sees the early universe in infrared — first light after the Big Bang, newborn planets clearing their nurseries, atmospheres of exoplanets. It’s our deepest window yet.',
  },
  {
    keys: ['iss', 'space station', 'station'],
    reply:
      'The ISS orbits Earth every 90 minutes at about 28,000 km/h, with crews living in zero gravity. It’s been continuously inhabited since November 2000 — longer than many people have been alive.',
  },
  {
    keys: ['asteroid', 'comet', 'meteor', 'impact'],
    reply:
      'Asteroids are the leftover building blocks of planet formation. One hit wiped out the dinosaurs 66 million years ago; today telescopes watch the skies, and missions like DART have proven we can nudge one off course.',
  },
  {
    keys: ['exoplanet', 'another earth', 'life beyond', 'aliens'],
    reply:
      'We’ve confirmed thousands of exoplanets around other stars. The search for another Earth is really a search for biosignatures — chemical fingerprints in the air of distant worlds. No answer yet, but the instruments are getting sharper.',
  },
  {
    keys: ['distance', 'far away', 'how far', 'light year'],
    reply:
      'Space is measured in light-years — one is about 9.46 trillion km, the distance light travels in a year. Neptune sits 4.5 billion km out; the nearest star, Proxima Centauri, is 4.24 light-years away.',
  },
  {
    keys: ['launch', 'rocket', 'how do rockets'],
    reply:
      'Rockets don’t push against the air — Newton’s first law does the work. Exhaust is thrown backwards, and the rocket gains equal momentum forwards. It brings its own reaction mass, so it works in vacuum.',
  },
  {
    keys: ['how old', 'age', 'billions'],
    reply:
      'The universe is about 13.8 billion years old. Our solar system formed 4.6 billion years ago from a collapsing cloud of gas and dust — the Sun ignited at its centre, and the planets grew from the leftover disk.',
  },
]

function pickReply(text, replies, fallback) {
  const lower = text.toLowerCase()
  for (let i = 0; i < RULES.length; i++) {
    if (RULES[i].keys.some((key) => lower.includes(key))) {
      return (replies && replies[i]) || RULES[i].reply
    }
  }
  return fallback || FALLBACK_REPLY
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Ask OrbitGuide for a reply to the latest user message.
 * @param {{ role: 'user' | 'assistant', content: string }[]} messages
 * @param {object} [options]
 * @param {string} [options.code] current app locale code
 * @param {string[]} [options.replies] localized legacy fallback replies
 * @param {string} [options.fallback] localized generic fallback
 * @param {string} [options.welcome] localized welcome message
 * @returns {Promise<{ reply: string, locale: string | null }>}
 */
export async function getChatReply(messages, options = {}) {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')
  const prompt = lastUser ? lastUser.content : ''
  const code = options.code || 'en'

  if (API_URL) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map(({ role, content }) => ({ role, content })),
          prompt,
          locale: code,
        }),
      })
      if (!response.ok) throw new Error(`Chat endpoint returned ${response.status}`)
      const data = await response.json()
      if (typeof data?.reply === 'string' && data.reply.trim()) {
        return { reply: data.reply, locale: null }
      }
      throw new Error('Chat endpoint returned no reply')
    } catch (error) {
      console.error('[chatService] Live chat failed, falling back to demo:', error)
    }
  }

  await delay(MOCK_DELAY_MS)
  return answer(prompt, code, options)
}

export { WELCOME_MESSAGE }