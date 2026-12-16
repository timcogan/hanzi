import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { toneOf } from '../scripts/validate'
import { characters, support } from '../src/data'
import { art } from '../src/graph'
import prompts from '../docs/illustration-prompts.json' with { type: 'json' }
import assets from '../public/assets.json' with { type: 'json' }
import { common, commonById, commonIds, dictionaryLabels, studyGloss } from '../src/data/common'
import rows from '../src/data/common-data.json' with { type: 'json' }
import ids from '../src/data/common-ids.json' with { type: 'json' }
import { componentBase, introductoryIds, positionOf, studyOrder } from '../src/data/commonIds'
import { collections } from '../src/data/provenance.json' with { type: 'json' }

test('the compact ID set matches all 3,500 first-tier positions and the pinned data', () => {
  assert.equal(common.length, 3500)
  assert.equal(collections.common.count, common.length)
  assert.equal(commonById.size, common.length)
  assert.deepEqual(commonIds, new Set(commonById.keys()))
  assert.deepEqual(new Set(ids), commonIds)
  assert.equal([...ids].length, common.length)
  assert.equal(common[0].id, '一')
  assert.equal(common[3499].id, '矗')
  assert.equal(
    createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
    collections.common.rowsSha256,
  )
})

test('the frequency index uses summed counts and preserves table order for ties and missing data', () => {
  const pin = collections.common.frequency
  assert.equal(pin.withCounts, 2755)
  assert.equal(pin.withoutCounts, 745)
  assert.equal(createHash('sha256').update(ids).digest('hex'), pin.idsSha256)
  const ranked = [...ids].slice(0, pin.withCounts)
  const missing = [...ids].slice(pin.withCounts)
  assert.equal(ranked.slice(0, 10).join(''), '的一了是不我在有人这')
  // 个 combines three counts to outrank 上. The last four share a count of eight.
  assert.equal(ranked.slice(13, 16).join(''), '个上地')
  assert.equal(ranked.slice(-4).join(''), '沛愚稠黯')
  assert.equal(missing.length, pin.withoutCounts)
  const counted = new Set(ranked)
  assert.deepEqual(
    missing,
    [...commonById.keys()].filter((id) => !counted.has(id)),
  )
})

test('the introductory sequence builds on simple forms before following the frequency list', () => {
  assert.deepEqual(introductoryIds, [
    ...'木火山水日月人口大小一天林明今我喝你女子好马吗是有不茶心想青言请情清晴目睛',
  ])
  for (const c of characters) {
    for (const part of c.parts) {
      const base = componentBase(part.id)
      if (introductoryIds.includes(base))
        assert.ok(positionOf(base) < positionOf(c.id), base + ' before ' + c.id)
    }
  }
  assert.equal(componentBase('亻'), '人')
  assert.equal(componentBase('氵'), '水')
  assert.equal(componentBase('忄'), '心')
  assert.equal(componentBase('讠'), '言')
  const remaining = [...ids].filter((id) => !introductoryIds.includes(id))
  assert.deepEqual(studyOrder, [...introductoryIds, ...remaining])
  assert.equal(studyOrder.length, common.length)
  studyOrder.forEach((id, index) => assert.equal(positionOf(id), index + 1))
})

test('every reference entry has a primary reading and distinct alternatives', () => {
  for (const { id, pinyin, variants, readings } of common) {
    assert.match(id, /^\p{Script=Han}$/u)
    assert.ok(toneOf(pinyin), id + ' primary reading')
    assert.equal(pinyin, readings[0])
    assert.equal(new Set(readings).size, readings.length)
    for (const sound of readings) {
      assert.ok(toneOf(sound) || (sound === 'hng' && id === '哼'), id + ' invalid reading ' + sound)
    }
    assert.equal(new Set([id, ...variants]).size, variants.length + 1, id + ' duplicate variant')
    for (const variant of variants) assert.match(variant, /^\p{Script=Han}$/u)
  }
  assert.deepEqual(commonById.get('发')?.variants, ['發', '髮'])
  assert.deepEqual(commonById.get('发')?.readings, ['fā', 'fà'])
  assert.deepEqual(commonById.get('云')?.variants, ['雲'])
  assert.deepEqual(
    common.filter((c) => !c.definition).map((c) => c.id),
    ['铝'],
  )
})

test('course characters have a single shared reference ID, reading and compatible script', () => {
  assert.equal(characters.length, 30)
  for (const { id, traditional, readings } of characters) {
    const entry = commonById.get(id)
    assert.ok(entry, id)
    assert.equal(entry.pinyin, readings[0].pinyin, id)
    assert.ok(id === traditional || entry.variants.includes(traditional), id)
  }
})

test('every character has distinct local art and a bilingual study gloss', () => {
  const labels = [...characters, ...support, ...dictionaryLabels]
  const illustrated = studyOrder.filter((id) => art(id))
  const paths = illustrated.map((id) => art(id)!.slice(1))
  assert.equal(paths.length, new Set(paths).size)
  assert.deepEqual(
    new Set(paths),
    new Set(assets.assets.flatMap((a) => a.paths).filter((path) => /^art\/.*-\d+\.webp$/.test(path))),
  )
  assert.deepEqual(illustrated, studyOrder)
  const hashes = paths.map((path) => {
    const bytes = readFileSync('public/' + path)
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', path)
    return createHash('sha256').update(bytes).digest('hex')
  })
  assert.equal(new Set(hashes).size, illustrated.length, 'each picture must be unique')
  for (const id of illustrated) {
    const label = labels.find((item) => item.id === id)
    if (!label) {
      const gloss = studyGloss(id)
      assert.ok(gloss?.en && gloss.es, id)
      continue
    }
    const sense = 'readings' in label ? label.readings[0] : label
    assert.ok(sense.meaning.en && sense.meaning.es, id)
    assert.equal(sense.pinyin, commonById.get(id)?.pinyin, id)
  }
})

test('every active watercolor tile matches its character and has no embedded metadata', () => {
  const published = new Set<string>()
  for (const sheet of prompts.sheets) {
    const ids = Array.from(sheet.ids)
    assert.equal(ids.length, sheet.serials.length)
    for (const [i, serial] of sheet.serials.entries()) {
      if (serial === null) continue // Replaced on the final sheet.
      const file = prompts.pathPattern.replace(
        '{serial}',
        String(serial).padStart(prompts.serialDigits, '0'),
      )
      assert.equal('public' + art(ids[i]), file, ids[i])
      assert.ok(!published.has(file), file)
      published.add(file)
      const data = readFileSync(file)
      assert.equal(data.toString('ascii', 0, 4), 'RIFF', file)
      assert.equal(data.readUInt32LE(4) + 8, data.length, file)
      for (let offset = 12; offset < data.length;) {
        const tag = data.toString('ascii', offset, offset + 4)
        assert.ok(['VP8 ', 'VP8X', 'VP8L', 'ALPH'].includes(tag), file + ' unexpected chunk ' + tag)
        const length = data.readUInt32LE(offset + 4)
        offset += 8 + length + (length % 2)
        assert.ok(offset <= data.length, file)
      }
    }
  }
  assert.deepEqual(
    published,
    new Set(
      assets.assets
        .flatMap((a) => a.paths)
        .filter((p) => p.startsWith('art/card-'))
        .map((p) => 'public/' + p),
    ),
  )
})
