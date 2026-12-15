import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sentences } from '../src/data'
import { commonById } from '../src/data/common'
import { studyOrder } from '../src/data/commonIds'
import { reviewExamples } from '../src/data/reviewExamples'
import { art, textOf } from '../src/graph'

test('early and illustrated review cards have a course sentence or an original example', () => {
  const covered = new Set(sentences.map(textOf).join(''))
  const required = studyOrder.filter(
    (id, i) => i < 60 || art(id) || '柒捌艘叁玖您啥叼皖矣俺蹋捻壬'.includes(id),
  )
  assert.deepEqual(
    required.filter((id) => !covered.has(id) && !reviewExamples[id]),
    [],
  )
})

test('review examples use the target character, aligned script forms and bilingual text', () => {
  for (const [id, example] of Object.entries(reviewExamples)) {
    const { simplified, traditional, en, es } = example
    assert.ok(commonById.has(id) && simplified.includes(id), id)
    assert.match(en, /\p{Letter}/u, id)
    assert.match(es, /\p{Letter}/u, id)
    assert.equal(traditional.length, simplified.length, id)
    for (const [i, char] of Array.from(simplified).entries()) {
      const variants = commonById.get(char)?.variants
      // These examples use the particle 了, home 家, verb 出 and stem 干 in both scripts.
      if (!variants?.length || '了家出干'.includes(char)) assert.equal(traditional[i], char, simplified)
      else assert.ok(variants.includes(traditional[i]), simplified)
    }
  }
})

test('each example syllable matches a reading, allowing the spoken tone of 一', () => {
  for (const { simplified, pinyin } of Object.values(reviewExamples)) {
    const chars = Array.from(simplified.replace(/[。！？]/g, ''))
    const sounds = pinyin.split(' ')
    assert.equal(chars.length, sounds.length, simplified)
    for (const [i, char] of chars.entries()) {
      if (char === '一' && ['起', '匹', '杯', '艘'].includes(chars[i + 1])) {
        assert.equal(sounds[i], 'yì', simplified)
      } else {
        assert.ok(
          commonById.get(char)?.readings.includes(sounds[i]),
          `${simplified} · ${char} ${sounds[i]}`,
        )
      }
    }
  }
})
