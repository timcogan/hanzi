import assert from 'node:assert/strict'
import { test } from 'node:test'
import { course, toneOf, validateGraph, validateProvenance } from '../scripts/validate'
import { readingForWord } from '../src/data/pinyin'
import provenance from '../src/data/provenance.json' with { type: 'json' }

function invalid(change: (data: typeof course) => void, reason: RegExp) {
  const altered = structuredClone(course)
  change(altered)
  assert.throws(() => validateGraph(altered), reason)
}

test('course resolves every link with bilingual labels and citations', () => {
  validateGraph()
  validateProvenance()
})

test('a lesson using 口 cannot precede its introduction', () => {
  invalid((c) => {
    const i = c.characters.findIndex((ch) => ch.id === '口')
    c.characters.push(...c.characters.splice(i, 1))
  }, /口 must precede 喝/)
})

test('tone placement handles contracted finals, ü and neutral syllables', () => {
  assert.deepEqual(
    ['qīng', 'qíng', 'shuǐ', 'liù', 'ma', 'lǜ', 'kǒu', 'yuè'].map(toneOf),
    [1, 2, 3, 4, 5, 4, 3, 4],
  )
  for (const bad of ['shǔi', 'líù', 'kǒú', 'koǔ', 'm4', 'qíng2', '']) assert.equal(toneOf(bad), null)
  invalid((c) => {
    c.readings[0].tone = 2
  }, /tone mark/)
})

test('multiple readings stay distinct and word-specific neutral tones are explicit', () => {
  const big = course.characters.find((c) => c.id === '大')!
  assert.equal(readingForWord('大人', big)?.pinyin, 'dà')
  assert.equal(readingForWord('大夫', big)?.pinyin, 'dài')
  assert.match(readingForWord('大夫', big)!.meaning.es, /médico/)
  invalid((c) => {
    c.words.find((w) => w.id === '大夫')!.pinyin = 'dàfu'
  }, /word pinyin/)
  invalid((c) => {
    c.words.find((w) => w.id === '眼睛')!.pinyin = 'yǎnjīng'
  }, /word pinyin/)
})

test('rejects broken character metadata, references, variants and translations', () => {
  invalid((c) => {
    c.characters.push(c.characters[0])
  }, /duplicate id/)
  invalid((c) => {
    c.characters[0].strokes = 0
  }, /stroke count/)
  invalid((c) => {
    c.characters[0].words = ['水']
  }, /related word/)
  invalid((c) => {
    c.characters.find((ch) => ch.id === '我')!.examples = ['wood']
  }, /unrelated example/)
  invalid((c) => {
    c.characters.find((x) => x.id === '晴')!.parts[0].id = 'missing'
  }, /invalid component/)
  invalid((c) => {
    c.words.find((w) => w.id === '树木')!.traditional = '树木'
  }, /traditional form/)
  invalid((c) => {
    c.words[0].meaning.es = ' '
  }, /meaning.es/)
})

test('rejects missing grammar, invalid sentence readings and broken dialogue links', () => {
  invalid((c) => {
    c.sentences[0].grammar.push('missing')
  }, /grammar links/)
  invalid((c) => {
    c.grammar[0].explanation.en = ''
  }, /explanation.en/)
  invalid((c) => {
    c.sentences[0].translation.es = ''
  }, /translation.es/)
  invalid((c) => {
    c.sentences[0].pinyin = 'bad'
  }, /pinyin/)
  invalid((c) => {
    c.dialogues[0].sentences.push('missing')
  }, /sentence links/)
})

test('historical claims and component functions require a source', () => {
  const manifest = structuredClone(provenance)
  manifest.history.木 = ''
  assert.throws(() => validateProvenance(manifest), /history citation/)
  assert.throws(() => validateProvenance({ ...provenance, structure: {} }), /structure citation/)
  assert.throws(() => validateProvenance({ ...provenance, lexical: {} }), /lexical citation/)
  assert.throws(() => validateProvenance({ ...provenance, review: '' }), /course review/)
})

test('the 青 family keeps different meaning cues and distinct pronunciations', () => {
  const family = [
    ['清', '氵', 'qīng'],
    ['晴', '日', 'qíng'],
    ['情', '忄', 'qíng'],
    ['请', '讠', 'qǐng'],
    ['睛', '目', 'jīng'],
  ]
  for (const [id, cue, pinyin] of family) {
    const c = course.characters.find((c) => c.id === id)!
    assert.equal(c.parts.find((part) => part.role === 'phonetic')?.id, '青')
    assert.equal(c.parts.find((part) => part.role === 'semantic')?.id, cue)
    assert.equal(c.readings[0].pinyin, pinyin)
  }
})

test('the drinking examples introduce modality, negation and time in context', () => {
  for (const [text, pattern] of [
    ['我喝水', 'svo'],
    ['我想喝水', 'want'],
    ['我不想喝水', 'negation'],
    ['我想喝茶', 'want'],
    ['我今天想喝茶', 'time'],
  ]) {
    const line = course.sentences.find((s) => s.words.join('') === text)
    assert.ok(line?.grammar.includes(pattern), text)
  }
})
