import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { productionHeaders } from './security.mjs'

const pages = [
  'learn',
  'practice',
  'review',
  'hanzi',
  'words',
  'grammar',
  'tones',
  'read', // Serve the shell for old bookmarks so it can redirect to Learn.
  'progress',
  'settings',
  'about',
]
const read = (file) => readFileSync(file, 'utf8')
const integrity = (path) =>
  'sha384-' +
  createHash('sha384')
    .update(readFileSync('dist' + path))
    .digest('base64')

// Attach integrity metadata to the emitted JS and CSS before copying route indexes.
const entryTypes = new Set()
const html = read('dist/index.html').replace(
  /(?:src|href)="(\/assets\/[\w.-]+\.(js|css))"/g,
  (attribute, path, type) => {
    entryTypes.add(type)
    return attribute + ' integrity="' + integrity(path) + '"'
  },
)
if (entryTypes.size !== 2 || !html.includes('Content-Security-Policy'))
  throw new Error('Missing entry point or content security policy')
writeFileSync('dist/index.html', html)
for (const page of pages) {
  mkdirSync('dist/' + page, { recursive: true })
  copyFileSync('dist/index.html', 'dist/' + page + '/index.html')
}

// Also emit a reusable policy for static hosts that support a _headers file.
const headers = Object.entries(productionHeaders)
  .map(([name, value]) => '  ' + name + ': ' + value)
  .join('\n')
writeFileSync('dist/_headers', '/*\n' + headers + '\n')

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((file) => file.isFile())
  .map((file) => (file.parentPath + '/' + file.name).replaceAll('\\', '/').slice(4))
  .filter(
    (path) =>
      !['/_headers', '/sw.js'].includes(path) &&
      (path === '/index.html' || !path.endsWith('/index.html')),
  )
  .sort()
// Keep individual same-origin URLs for the first visit. Offline installation fetches
// bounded groups of unchanged files with integrity checks over the packed bytes.
const packed = new Set()
function makePacks(directory, suffix, batchSize) {
  const paths = files.filter((path) => path.startsWith(directory) && path.endsWith(suffix))
  const result = []
  for (let i = 0; i < paths.length; i += batchSize) {
    const group = paths.slice(i, i + batchSize)
    const parts = group.map((path) => readFileSync('dist' + path))
    const bytes = Buffer.concat(parts)
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 32)
    const pack = directory + 'pack-' + hash + '.bin'
    writeFileSync('dist' + pack, bytes)
    result.push([
      pack,
      group.map((path, n) => [path.slice(directory.length, -suffix.length), parts[n].length]),
    ])
    for (const path of group) packed.add(path)
  }
  return result
}
const audioPacks = makePacks('/audio/', '.mp3', 64)
const artPacks = makePacks('/art/', '.webp', 32)
// Cloudflare redirects /index.html to /. Fetch the canonical URL and verify the built file.
const offline = files
  .filter((path) => !packed.has(path))
  .concat([...audioPacks, ...artPacks].map(([pack]) => pack))
const assets = offline.map((path) => [path === '/index.html' ? '/' : path, integrity(path)])
const template = read('scripts/sw.js')
const manifest = JSON.stringify(assets)
const packs = JSON.stringify(audioPacks)
const pictures = JSON.stringify(artPacks)
const routes = JSON.stringify(['/', ...pages.map((page) => '/' + page)])
const digest = createHash('sha256')
  .update(template)
  .update(manifest)
  .update(packs)
  .update(pictures)
  .update(routes)
  .update(headers)
const cache = 'mandarin-' + digest.digest('hex').slice(0, 16)
writeFileSync(
  'dist/sw.js',
  'const version = ' +
    JSON.stringify(cache) +
    '\nconst assets = ' +
    manifest +
    '\nconst audioPacks = ' +
    packs +
    '\nconst artPacks = ' +
    pictures +
    '\nconst routes = ' +
    routes +
    '\n' +
    template,
)
console.log(
  cache,
  assets.length,
  'offline resources including',
  audioPacks.length,
  'audio packs and',
  artPacks.length,
  'art packs',
)
