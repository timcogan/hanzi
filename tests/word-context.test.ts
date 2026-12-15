import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ids from '../src/data/common-ids.json' with { type: 'json' }
import rows from '../src/data/common-data.json' with { type: 'json' }
import context from '../src/data/word-context.json' with { type: 'json' }
import { collections } from '../src/data/provenance.json' with { type: 'json' }
import { toneOf } from '../src/data/pinyin'

test('the pinned dictionary extract covers each selected character once in stable frequency order', () => {
  const expected = collections.wordContext.sha256
  const bytes = readFileSync(new URL('../src/data/word-context.json', import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expected)
  const omitted = new Set('您俺啥艘叼蹋捻匕壬玖矣叁柒捌皖')
  assert.equal(context.length, 3485)
  assert.deepEqual(
    context.map(([id]) => id),
    [...ids].filter((id) => !omitted.has(id)),
  )
})

test('each contextual word aligns the target, scripts, pinyin and plain English sense', () => {
  const common = new Map(rows.map(([id, readings, , variants]) => [id, { readings, variants }]))
  // CC-CEDICT uses a few traditional spellings outside the Unihan subset.
  const additionalPairs = new Set('涌湧 喂餵 卧臥 碱鹼 羡羨 痹痺 侄姪 棱稜 蝎蠍'.split(' '))
  let primary = 0
  for (const row of context) {
    assert.equal(row.length, 5)
    assert.ok(row.every((value) => typeof value === 'string' && value === value.normalize('NFC')))
    const [id, simplified, traditional, pinyin, gloss] = row
    const entry = common.get(id)
    assert.ok(entry, id)
    assert.match(simplified, /^\p{Script=Han}{2,4}$/u)
    assert.match(traditional, /^\p{Script=Han}{2,4}$/u)
    const word = [...simplified]
    const trad = [...traditional]
    const syllables = pinyin.split(' ')
    assert.equal(word.length, trad.length, id)
    assert.equal(word.length, syllables.length, id)
    assert.ok(
      syllables.every((syllable) => toneOf(syllable) !== null),
      pinyin,
    )
    const target = word.indexOf(id)
    assert.ok(target >= 0, id)
    const variant = trad[target]
    assert.ok(
      id === variant || entry.variants.includes(variant) || additionalPairs.has(id + variant),
      id,
    )
    if (syllables[target] === entry.readings.split(' ')[0]) primary++
    assert.match(gloss, /^[a-zA-Z0-9][A-Za-zé0-9', -]{1,47}[!?]?$/)
    assert.doesNotMatch(gloss, /\b(?:variant|archaic|obsolete|vulgar|abbr|classifier|sb|sth)\b/i)
  }
  assert.ok(primary >= context.length * 0.99)
})

test('beginner examples use everyday senses, marked ü and neutral syllables', () => {
  const byId = new Map(context.map(([id, ...word]) => [id, word]))
  assert.deepEqual(byId.get('电'), ['电脑', '電腦', 'diàn nǎo', 'computer'])
  assert.deepEqual(byId.get('同'), ['同学', '同學', 'tóng xué', 'classmate'])
  assert.deepEqual(byId.get('儿'), ['女儿', '女兒', 'nǚ ér', 'daughter'])
  assert.deepEqual(byId.get('我'), ['我们', '我們', 'wǒ men', 'we'])
})
