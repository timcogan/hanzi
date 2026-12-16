import assert from 'node:assert/strict'
import { test } from 'node:test'
import { matchesStructure } from '../src/CharacterFilters'
import { characters } from '../src/data'
import { characterFacts } from '../src/data/characterFacts'
import { common } from '../src/data/common'

test('all catalog glyphs are searchable by their own radical, parts and stroke count', () => {
  for (const { id, variants } of common) {
    for (const form of [id, ...variants]) {
      const { radical, parts, strokes } = characterFacts.get(form)!
      assert.ok(matchesStructure(id, form, '', String(strokes)), form)
      assert.ok(!matchesStructure(id, form, radical, String(strokes + 1)), form)
      for (const part of [radical, ...parts]) {
        assert.ok(matchesStructure(id, form, part, String(strokes)), form + part)
      }
    }
  }
})

test('lesson shapes supplement the graphic descriptions, without overriding a variant', () => {
  for (const { id, parts } of characters) {
    for (const part of parts) assert.ok(matchesStructure(id, id, part.id, ''), id)
  }
  assert.ok(matchesStructure('青', '青', '月', '8'))
  assert.ok(matchesStructure('青', '青', '⺝', '8'))
  assert.ok(matchesStructure('请', '請', '訁', '15'))
  assert.ok(matchesStructure('请', '請', '言', '15'))
  assert.ok(!matchesStructure('请', '請', '讠', '15'))
  assert.ok(!matchesStructure('妈', '媽', '马', '13'))
  assert.ok(matchesStructure('妈', '媽', '馬', '13'))
  assert.ok(!matchesStructure('妈', '媽', '馬', '6'))
})

test('a card showing several forms falls back to the base form for both criteria', () => {
  assert.ok(matchesStructure('发', '發 髮', '又', '5'))
  assert.ok(!matchesStructure('发', '發 髮', '髟', '5'))
  assert.ok(!matchesStructure('发', '發 髮', '又', '12'))
  assert.ok(!matchesStructure('?', '?', '木', ''))
  assert.ok(!matchesStructure('林', '林', '', 'abc'))
})
