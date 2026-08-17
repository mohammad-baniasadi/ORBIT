import g1 from './translations/group1.js'
import g2 from './translations/group2.js'
import g3 from './translations/group3.js'
import g4 from './translations/group4.js'
import g5 from './translations/group5.js'
import g6 from './translations/group6.js'
import { stringOverlays } from './strings'

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function merge(base, overlay) {
  const out = { ...base }
  for (const key of Object.keys(overlay)) {
    if (isPlainObject(overlay[key]) && isPlainObject(out[key])) {
      out[key] = merge(out[key], overlay[key])
    } else {
      out[key] = overlay[key]
    }
  }
  return out
}

const baseGroups = [g1, g2, g3, g4, g5, g6]

export const translations = {}

for (const group of baseGroups) {
  for (const code of Object.keys(group)) {
    translations[code] = merge(group[code] || {}, stringOverlays[code] || {})
  }
}

export const t = (code) => translations[code] || translations.en

export const ui = (code, key) => {
  const t0 = translations[code] || translations.en
  return (t0.ui && t0.ui[key]) || translations.en.ui[key] || key
}

export const labelOf = (code, key) => {
  const t0 = translations[code] || translations.en
  return (
    (t0.labels && t0.labels[key]) ||
    (translations.en.labels && translations.en.labels[key]) ||
    key
  )
}

export const monthsOf = (code) => {
  const t0 = translations[code] || translations.en
  return (t0.months && t0.months.length) ? t0.months : translations.en.months
}

export const dataOf = (code) => {
  const t0 = translations[code] || translations.en
  return (t0.data && Object.keys(t0.data).length) ? t0.data : translations.en.data
}

export const formatTemplate = (template, vars) => {
  if (!template || typeof template !== 'string') return template || ''
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    vars && vars[key] != null ? String(vars[key]) : match
  )
}

export const nameOf = (code, kind, englishName) => {
  const t0 = translations[code] || translations.en
  const enItems = translations.en.sections[kind].items
  const localItems = (t0.sections && t0.sections[kind] && t0.sections[kind].items) || enItems
  const index = enItems.indexOf(englishName)
  if (index === -1) return englishName
  return localItems[index] || englishName
}

export const sectionTitle = (code, kind) => {
  const t0 = translations[code] || translations.en
  return (t0.sections && t0.sections[kind] && t0.sections[kind].title) || translations.en.sections[kind].title
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

const STATUS_KEYS = {
  Complete: 'statusComplete',
  Active: 'statusActive',
  'En Route': 'statusEnRoute',
  'In Development': 'statusInDevelopment',
  'ON MANIFEST': 'statusOnManifest',
}

const GROUP_KEYS = {
  Single: 'groupSingle',
  Inner: 'groupInner',
  Irregular: 'groupIrregular',
  'Carme / retrograde': 'groupCarme',
  'Ananke / retrograde': 'groupAnanke',
  'Pasiphae / retrograde': 'groupPasiphae',
  Galilean: 'groupGalilean',
  'Himalia / prograde': 'groupHimalia',
  Regular: 'groupRegular',
  'Norse / retrograde': 'groupNorse',
  'Gallic / prograde': 'groupGallic',
  'Ring moons': 'groupRingMoons',
  'Co-orbitals': 'groupCoOrbitals',
  'Inuit / prograde': 'groupInuit',
  'Outer · retrograde': 'groupOuterRetrograde',
  'Largest moons': 'groupLargest',
  'Major moons': 'groupMajor',
  Outer: 'groupOuter',
  'Captured giant': 'groupCapturedGiant',
  'Pluto system': 'groupPlutoSystem',
}

const CATEGORY_KEYS = {
  PHYSICS: 'categoryPhysics',
  ENGINEERING: 'categoryEngineering',
  OBSERVATION: 'categoryObservation',
  'PLANETARY SCIENCE': 'categoryPlanetary',
}

const METRIC_KEYS = {
  distanceLabel: 'metricDistance',
  temperature: 'metricTemperature',
  radiusKm: 'metricRadius',
  massEarth: 'metricMass',
  gravityMs: 'metricGravity',
  dayLabel: 'metricDay',
  moons: 'metricMoons',
}

export const typeLabel = (code, type) =>
  labelOf(code, type ? 'type' + cap(type) : 'typeMoon')

export const missionTypeLabel = (code, type) =>
  labelOf(code, 'mission' + cap(type))

export const statusLabel = (code, status) =>
  labelOf(code, STATUS_KEYS[status] || 'statusActive')

export const filterLabel = (code, id) => labelOf(code, 'filter' + cap(id))

export const tagLabel = (code, tag) => labelOf(code, 'tag' + cap(tag))

export const categoryLabel = (code, category) =>
  labelOf(code, CATEGORY_KEYS[category] || category)

export const groupLabel = (code, group) =>
  labelOf(code, GROUP_KEYS[group] || group)

export const metricLabel = (code, key) =>
  labelOf(code, METRIC_KEYS[key] || key)

export const monthName = (code, index) => {
  const months = monthsOf(code)
  return (months && months[index]) || translations.en.months[index]
}

export const formatDay = (code, date) => {
  if (!date) return ''
  const parts = String(date).split('-').map(Number)
  if (parts.some((n) => !n)) return String(date)
  const [y, m, d] = parts
  return `${d} ${monthName(code, m - 1)} ${y}`
}