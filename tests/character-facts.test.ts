import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { characters } from '../src/data/characters'
import { componentShape, guidedVariants } from '../src/data/guidedVariants'
import { common, commonIds } from '../src/data/common'
import { characterFacts } from '../src/data/characterFacts'
import rows from '../src/data/character-facts.json' with { type: 'json' }
import provenance from '../src/data/character-facts-provenance.json' with { type: 'json' }

test('each study character and its distinct traditional variants have a count and radical', () => {
  const expected = new Set(common.flatMap(({ id, variants }) => [id, ...variants]))
  const { coverage } = provenance
  assert.equal(commonIds.size, coverage.studyCharacters)
  assert.equal(expected.size, coverage.allGlyphs)
  assert.equal(rows.length, expected.size)
  assert.deepEqual(new Set(characterFacts.keys()), expected)
  assert.equal(createHash('sha256').update(JSON.stringify(rows)).digest('hex'), provenance.rowsSha256)
  for (const [id, { strokes, radical }] of characterFacts) {
    assert.ok(Number.isInteger(strokes) && strokes >= 1 && strokes <= 32, id)
    assert.match(radical, /^\p{Unified_Ideograph}$/u, id)
  }
  for (const { id, strokes, radical } of characters) {
    assert.equal(characterFacts.get(id)?.strokes, strokes, id)
    assert.equal(characterFacts.get(id)?.radical, radical, id)
  }
  assert.equal(characterFacts.get('银')?.radical, '钅')
  assert.equal(characterFacts.get('銀')?.radical, '金')
  assert.equal(characterFacts.get('妈')?.strokes, 6)
  assert.equal(characterFacts.get('媽')?.strokes, 13)
})

test('graphic splits preserve position, repeated parts and complete Unicode code points', () => {
  let studyDescriptions = 0
  let allDescriptions = 0
  for (const [id, , , description] of rows) {
    assert.ok(typeof id === 'string' && typeof description === 'string')
    const { parts, layout } = characterFacts.get(id)!
    if (!description) {
      assert.deepEqual(parts, [])
      assert.equal(layout, null)
      continue
    }
    allDescriptions++
    if (commonIds.has(id)) studyDescriptions++
    assert.match(
      description,
      /^(?:[⿰⿱⿴⿵⿶⿷⿸⿹⿺⿼⿽]\p{Script=Han}{2}|[⿲⿳]\p{Script=Han}{3})$/u,
      id,
    )
    assert.deepEqual(parts, [...description].slice(1))
    assert.ok(!parts.includes(id), id)
    assert.ok(layout, id)
  }
  assert.equal(studyDescriptions, provenance.coverage.studyDescriptions)
  assert.equal(allDescriptions, provenance.coverage.allDescriptions)
  assert.deepEqual(characterFacts.get('林')?.parts, ['木', '木'])
  assert.deepEqual(characterFacts.get('全')?.parts, ['𠆢', '王'])
  assert.deepEqual(characterFacts.get('门')?.parts, ['丨', '丶', '𠃌'])
  assert.equal(characterFacts.get('的')?.layout, 'left-right')
  assert.equal(characterFacts.get('森')?.layout, 'top-bottom')
  assert.equal(characterFacts.get('国')?.layout, 'surround')
  for (const id of '一大学') assert.equal(characterFacts.get(id)?.layout, null)
})

test('the compact guided variant data follows the displayed glyph', () => {
  for (const c of characters.filter((c) => c.id !== c.traditional)) {
    const facts = characterFacts.get(c.traditional)!
    assert.deepEqual(guidedVariants.get(c.traditional), {
      strokes: facts.strokes,
      radical: facts.radical,
    })
    assert.deepEqual(
      c.parts.map((p) => componentShape(p.id, true)),
      facts.parts,
    )
  }
})
