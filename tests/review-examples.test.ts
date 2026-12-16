import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lessonExamples } from '../src/data/lessonContexts'
import { commonById } from '../src/data/common'
import { studyOrder } from '../src/data/commonIds'
import { reviewExamples } from '../src/data/reviewExamples'
import { collections } from '../src/data/provenance.json' with { type: 'json' }
import { art, extra } from '../src/graph'

test('every illustrated character has a bilingual review example', () => {
  for (const id of studyOrder) {
    const example = lessonExamples(id)[0]
    assert.ok(example?.simplified.includes(id) && example.es && example.en, id)
  }
})

test('review examples use the target character, aligned script forms and bilingual text', () => {
  const spellings = new Map(Object.entries(collections.reviewExamples.traditionalWords.words))
  const checked = new Set<string>()
  for (const [id, example] of Object.entries(reviewExamples)) {
    const { simplified, traditional, en, es } = example
    assert.ok(commonById.has(id) && simplified.includes(id), id)
    assert.match(en, /\p{Letter}/u, id)
    assert.match(es, /\p{Letter}/u, id)
    assert.equal(traditional.length, simplified.length, id)
    // A word can preserve a glyph or disambiguate a variant, e.g. 面条 → 麵條.
    if (spellings.has(simplified)) {
      assert.equal(traditional, spellings.get(simplified), simplified)
      checked.add(simplified)
      continue
    }
    for (const [i, char] of Array.from(simplified).entries()) {
      const variants = commonById.get(char)?.variants
      // These senses use the same glyph in both scripts, including 同 (same),
      // 面 (face) and 只 (only).
      if (!variants?.length || '了家出干同面只'.includes(char))
        assert.equal(traditional[i], char, simplified)
      else assert.ok(variants.includes(traditional[i]), simplified)
    }
  }
  assert.deepEqual(checked, new Set(spellings.keys()))
})

test('illustrated review examples demonstrate their selected reading and traditional form', () => {
  for (const id of studyOrder.filter((id) => art(id))) {
    const example = reviewExamples[id]
    if (!example) continue
    const i = example.simplified.indexOf(id)
    const entry = commonById.get(id)!
    assert.equal(example.pinyin.split(' ')[i], extra[id]?.pinyin ?? entry.pinyin, id)
    assert.equal(example.traditional[i], extra[id]?.traditional ?? entry.variants[0] ?? id, id)
  }
})

test('example readings allow spoken 一 and documented neutral syllables in their words', () => {
  const words = Object.entries(collections.reviewExamples.neutralReadings.words)
  const matched = new Set<string>()
  for (const { simplified, pinyin } of Object.values(reviewExamples)) {
    const chars = Array.from(simplified.replace(/[。！？]/g, ''))
    const sounds = pinyin.split(' ')
    assert.equal(chars.length, sounds.length, simplified)
    for (const [i, char] of chars.entries()) {
      if (char === '一' && ['起', '匹', '杯', '艘'].includes(chars[i + 1])) {
        assert.equal(sounds[i], 'yì', simplified)
      } else if (!commonById.get(char)?.readings.includes(sounds[i])) {
        const match = words.find(([word, reading]) => {
          const start = simplified.indexOf(word)
          return (
            start >= 0 &&
            i >= start &&
            i < start + word.length &&
            sounds.slice(start, start + word.length).join(' ') === reading
          )
        })
        assert.ok(match, `${simplified} · ${char} ${sounds[i]}`)
        matched.add(match[0])
      }
    }
  }
  assert.deepEqual(matched, new Set(words.map(([word]) => word)))
})
