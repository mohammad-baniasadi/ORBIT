// Validates that a locale overlay file in src/i18n/strings matches en.js structure exactly.
// Usage: node scripts/check-locale.mjs <code>  e.g. node scripts/check-locale.mjs fa-IR
import fs from 'fs'
import path from 'path'

const dir = 'src/i18n/strings'

function shape(value) {
  if (Array.isArray(value)) return `[${value.length}]`
  if (value && typeof value === 'object') {
    const keys = Object.keys(value)
    return `{${keys.map((k) => `${k}:${shape(value[k])}`).join(',')}}`
  }
  return typeof value
}

async function load(code) {
  const file = path.join(dir, `${code}.js`)
  const url = new URL(`file:///${path.resolve(file).replace(/\\/g, '/')}`)
  const mod = await import(url)
  const data = mod.default || mod
  return data[code]
}

const en = await load('en')

const localeCodes = process.argv.slice(2)
if (!localeCodes.length) {
  console.log('Usage: node scripts/check-locale.mjs <code> [code...]')
  process.exit(1)
}

let allOk = true
for (const code of localeCodes) {
  try {
    const local = await load(code)
    const enShape = shape(en)
    const localShape = shape(local)
    const ok = enShape === localShape
    if (!ok) {
      allOk = false
      console.log(`FAIL ${code}`)
      // find first diff
      const enKeys = Object.keys(en)
      const localKeys = Object.keys(local)
      for (const k of enKeys) {
        if (!(k in local)) console.log(`  missing top key: ${k}`)
      }
      for (const k of localKeys) {
        if (!(k in en)) console.log(`  extra top key: ${k}`)
      }
    } else {
      console.log(`OK   ${code}`)
    }
  } catch (e) {
    allOk = false
    console.log(`FAIL ${code} — ${e.message}`)
  }
}
process.exit(allOk ? 0 : 1)