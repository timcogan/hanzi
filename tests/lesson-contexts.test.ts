import test from 'node:test'
import assert from 'node:assert/strict'
import { common } from '../src/data/common'
import { lessonExamples } from '../src/data/lessonContexts'
import { hasAudio, hasRecording } from '../src/audio/library'
import { han, extra } from '../src/graph'

test('every character has an example, with whole word glosses and no repeated entries', () => {
  let bilingual = 0
  for (const { id } of common) {
    const examples = lessonExamples(id)
    assert.ok(examples.length >= 1 && examples.length <= 3, id)
    assert.equal(new Set(examples.map((e) => e.simplified)).size, examples.length, id)
    for (const e of examples) {
      assert.ok(e.simplified.includes(id) && e.en && e.pinyin, id)
      assert.equal(Array.from(e.simplified).length, Array.from(e.traditional).length, id)
    }
    if (examples[0].es) {
      bilingual++
      assert.ok(hasAudio(examples[0].simplified, examples[0].pinyin), id)
    }
  }
  assert.equal(bilingual, common.length)
  assert.equal(common.find((c) => c.id === '氢')?.definition, 'hydrogen')
  assert.equal(lessonExamples('电')[0].simplified, '电脑')
})

test('the primary reading has a native sample or an aligned spoken example on all 3,500 lessons', () => {
  const contextual: string[] = []
  for (const c of common) {
    const id = c.id
    const pinyin = han[id]?.readings[0].pinyin ?? extra[id]?.pinyin ?? c.pinyin
    if (hasRecording(id, pinyin) || hasRecording(pinyin, pinyin)) continue
    const e = lessonExamples(id)[0]
    assert.equal(e.pinyin.split(' ')[Array.from(e.simplified).indexOf(id)], pinyin, id)
    assert.ok(hasAudio(e.simplified, e.pinyin), id)
    contextual.push(id)
  }
  assert.equal(contextual.length, 17)
})
