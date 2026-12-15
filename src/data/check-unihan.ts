// Optional editorial check. The site build and the learner's browser never fetch these files.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { characters, support } from './index'
import manifest from './provenance.json'

const [, , archive, table] = process.argv
assert(archive && table, 'Usage: tsx src/data/check-unihan.ts Unihan.zip CJKRadicals.txt')
const source = manifest.sources.find((s) => s.id === 'unihan')!
function verify(file: string, digest: string | undefined) {
  const bytes = readFileSync(file)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, file + ' checksum mismatch')
  return bytes
}
verify(archive, source.sha256)
const radicals = new Map<string, string>()
for (const line of verify(table, source.radicalsSha256).toString().split('\n')) {
  if (!/^\d/.test(line)) continue
  const [key, , code] = line.split(/;\s*/)
  radicals.set(key, String.fromCodePoint(parseInt(code, 16)))
}

// For the pinned version the necessary properties occur in these three members.
const entities = [...characters, ...support]
const code = (s: string) => 'U+' + s.codePointAt(0)!.toString(16).toUpperCase()
const rows = new Map(entities.map((e) => [code(e.id), new Map<string, string>()]))
for (const member of ['IRGSources', 'Readings', 'Variants']) {
  const data = execFileSync('unzip', ['-p', resolve(archive), 'Unihan_' + member + '.txt'], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  })
  for (const line of data.split('\n')) {
    const row = rows.get(line.slice(0, line.indexOf('\t')))
    if (!row) continue
    const [, property, value] = line.split('\t')
    row.set(property, value)
  }
}

for (const entry of entities) {
  const { id, traditional } = entry
  const row = rows.get(code(id))!
  const variants = row.get('kTraditionalVariant')?.split(' ') ?? [code(id)]
  assert(variants.includes(code(traditional)), id + ' traditional form')
  const primary = 'readings' in entry ? entry.readings[0].pinyin : entry.pinyin
  assert.equal(primary, row.get('kMandarin')?.split(' ')[0], id + ' main reading')
  if (!('readings' in entry)) continue
  for (const reading of entry.readings.slice(1)) {
    const other = row.get('kHanyuPinyin')?.split(/[:, ]/)
    assert(other?.includes(reading.pinyin), id + ' alternate reading')
  }
  assert.equal(entry.strokes, Number(row.get('kTotalStrokes')?.split(' ')[0]), id + ' stroke count')
  const radical = radicals.get(row.get('kRSUnicode')!.split('.')[0])
  // Use the common simplified shapes in the learner's search index.
  const display = radical === '艸' ? '艹' : radical === '靑' ? '青' : radical
  assert.equal(entry.radical, display, id + ' radical')
}
console.log('Checked ' + entities.length + ' characters against ' + source.title)
