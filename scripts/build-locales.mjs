import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const readData = (rel) => {
  const txt = readFileSync(join(root, rel), 'utf8')
    .replace(/^\s*export default\s*/, '')
    .trim()
    .replace(/;\s*$/, '')
  return new Function(`return ${txt}`)()
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
function merge(base, overlay) {
  const out = { ...base }
  for (const key of Object.keys(overlay)) {
    out[key] =
      isPlainObject(overlay[key]) && isPlainObject(out[key])
        ? merge(out[key], overlay[key])
        : overlay[key]
  }
  return out
}

const groups = [1, 2, 3, 4, 5, 6].map((n) =>
  readData(`src/i18n/translations/group${n}.js`)
)
const codes = ['en','fa-IR','fa-AF','ar','he','az','tr','uz','fa-TJ','zh-CN','hi','de','es','fr','ru']
const overlays = Object.fromEntries(
  codes.map((code) => [code, readData(`src/i18n/strings/${code}.js`)[code] || {}])
)

const outDir = join(root, 'src', 'i18n', 'locales-data')
mkdirSync(outDir, { recursive: true })

for (const code of codes) {
  let merged = {}
  for (const g of groups) if (isPlainObject(g[code])) merged = merge(merged, g[code])
  merged = merge(merged, overlays[code])
  writeFileSync(
    join(outDir, `${code}.js`),
    `export default ${JSON.stringify(merged, null, 2)}\n`
  )
  console.log(`locales-data/${code}.js  ${(JSON.stringify(merged).length / 1024).toFixed(1)} KB`)
}
console.log('DONE')
