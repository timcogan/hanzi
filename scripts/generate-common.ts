// Optional. Reproduce the common-character reference from the pinned Unicode archive.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import provenance from '../src/data/provenance.json' with { type: 'json' }

const archive = process.argv[2]
assert(archive, 'Usage: tsx scripts/generate-common.ts Unihan.zip')
const source = provenance.sources.find((s) => s.id === 'unihan')!
const digest = createHash('sha256').update(readFileSync(archive)).digest('hex')
assert.equal(digest, source.sha256, 'Unexpected Unihan archive')

function lines(member: string) {
  return execFileSync('unzip', ['-p', resolve(archive), 'Unihan_' + member + '.txt'], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  }).split('\n')
}

function glyph(code: string) {
  assert(/^U\+[0-9A-F]{4,5}$/.test(code), code)
  return String.fromCodePoint(parseInt(code.slice(2), 16))
}

// First-tier table positions are 1 through 3500, inclusive.
const size = 3500
const codes: string[] = []
const properties = new Map<string, Map<string, string>>()
for (const line of lines('OtherMappings')) {
  const match = /^(U\+[0-9A-F]+)\tkTGH\t2013:(\d+)$/.exec(line)
  if (!match) continue
  const index = Number(match[2]) - 1
  if (index >= size) continue
  const code = match[1]
  assert(index >= 0 && !codes[index] && !properties.has(code), 'Invalid or repeated kTGH entry')
  codes[index] = code
  properties.set(code, new Map())
}
assert.equal(properties.size, size, 'Incomplete kTGH first tier')

for (const member of ['Readings', 'Variants']) {
  for (const line of lines(member)) {
    const [code, key, value] = line.split('\t')
    properties.get(code)?.set(key, value)
  }
}

const rows = codes.map((code) => {
  const row = properties.get(code)!
  const pinyin = row.get('kMandarin')?.split(' ')[0]
  assert(pinyin, code + ' missing primary reading')
  const readings = new Set([pinyin])
  for (const token of row.get('kTGHZ2013')?.split(' ') ?? []) {
    const value = token.split(':')[1]
    assert(value, code + ' missing dictionary reading')
    readings.add(value.normalize('NFC'))
  }
  const variants = (row.get('kTraditionalVariant')?.split(' ') ?? [])
    .filter((variant) => variant !== code)
    .map(glyph)
    .join('')
  return [glyph(code), [...readings].join(' '), row.get('kDefinition') ?? '', variants]
})

// kHanyuPinlu counts each reading separately. Keep the original kTGH order
// within ties and put entries without a recorded count after the ranked ones.
const order = codes.map((code, index) => {
  const raw = properties.get(code)!.get('kHanyuPinlu')
  const count =
    raw === undefined
      ? 0
      : raw.split(' ').reduce((sum, token) => {
          const match = /^[a-z\u0300-\u0302\u0304\u0308\u030c]+\((\d+)\)$/.exec(token.normalize('NFD'))
          assert(match, code + ' malformed kHanyuPinlu token ' + token)
          const n = Number(match[1])
          assert(n > 0 && Number.isSafeInteger(sum + n), code + ' invalid kHanyuPinlu count')
          return sum + n
        }, 0)
  return { id: glyph(code), count, index }
})
const pin = provenance.collections.common.frequency
assert.equal(order.filter(({ count }) => count > 0).length, pin.withCounts)
assert.equal(order.filter(({ count }) => count === 0).length, pin.withoutCounts)
const ids = order
  .sort((a, b) => b.count - a.count || a.index - b.index)
  .map(({ id }) => id)
  .join('')
assert.equal(createHash('sha256').update(ids).digest('hex'), pin.idsSha256)
const dictionary = rows.map((row) => JSON.stringify(row)).join(',\n')
writeFileSync('src/data/common-ids.json', JSON.stringify(ids) + '\n')
writeFileSync('src/data/common-data.json', '[\n' + dictionary + '\n]\n')
console.log('Extracted ' + rows.length + ' common characters from ' + source.title)
