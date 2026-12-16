import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import contextRows from '../src/data/word-context.json' with { type: 'json' }
import facts from '../src/data/character-facts.json' with { type: 'json' }
import factsSource from '../src/data/character-facts-provenance.json' with { type: 'json' }
import glossSource from '../src/data/spanish-provenance.json' with { type: 'json' }
import { spanishGloss } from '../src/data/spanish'
import { characterFacts } from '../src/data/characterFacts'
import { reviewExamples } from '../src/data/reviewExamples'
import glosses from '../src/data/english-glosses.json' with { type: 'json' }
import translations from '../src/data/word-translations.json' with { type: 'json' }
import { wordExample } from '../src/data/lessonContexts'
import { bilingualExample } from '../src/data/contexts'
import commonRows from '../src/data/common-data.json' with { type: 'json' }
import frequencyIds from '../src/data/common-ids.json' with { type: 'json' }
import { commonIds, componentBase, introductoryIds, studyOrder } from '../src/data/commonIds'
import { commonById, dictionaryLabels } from '../src/data/common'
import { pathToFileURL } from 'node:url'
import provenance from '../src/data/provenance.json' with { type: 'json' }
import {
  characters,
  components,
  dialogues,
  grammar,
  passages,
  readings,
  sentences,
  support,
  words,
} from '../src/data'
import type { Localized } from '../src/data/types'
import { readingForWord, toneOf } from '../src/data/pinyin'

export { toneOf }

export const course = {
  characters,
  components,
  dialogues,
  grammar,
  passages,
  readings,
  sentences,
  support,
  words,
}

function required(value: string, path: string) {
  assert(
    typeof value === 'string' && value.trim() && value.trim() === value,
    path + ' is empty or untrimmed',
  )
  assert(value.normalize() === value, path + ' must be NFC')
}

function translated(value: Localized, path: string) {
  required(value?.en, path + '.en')
  required(value?.es, path + '.es')
}

function index<T extends { id: string }>(rows: T[], name: string) {
  assert(rows.length, name + ' is empty')
  const map = new Map<string, T>()
  for (const row of rows) {
    required(row.id, name + ' id')
    assert(!map.has(row.id), name + ' duplicate id ' + row.id)
    map.set(row.id, row)
  }
  return map
}

const han = /^\p{Script=Han}$/u

// The final syllable is neutral in these course words. Explicit entries keep
// accidental tone omissions on all other words detectable.
const neutralFinals = new Set(['木头', '月亮', '大人', '大夫', '眼睛'])

function neutral(syllable: string) {
  return syllable
    .normalize('NFD')
    .replace(/[\u0304\u0301\u030c\u0300]/gu, '')
    .normalize()
}

export function validateGraph(data = course) {
  const lessons = index(data.characters, 'characters')
  const extras = index(data.support, 'support')
  const parts = index(data.components, 'components')
  const sounds = index(data.readings, 'readings')
  const vocab = index(data.words, 'words')
  const lines = index(data.sentences, 'sentences')
  const rules = index(data.grammar, 'grammar')

  for (const part of parts.values()) {
    assert(han.test(part.id), part.id + ' component glyph')
    translated(part.meaning, part.id + ' component meaning')
  }
  for (const r of sounds.values()) {
    translated(r.meaning, r.id + ' meaning')
    assert.equal(r.id, r.character + '-' + r.pinyin, r.id + ' reading id')
    assert.equal(toneOf(r.pinyin), r.tone, r.id + ' tone mark')
    assert(
      lessons.get(r.character)?.readings.some((child) => child.id === r.id),
      r.id + ' unused reading',
    )
  }
  for (const e of extras.values()) {
    assert(han.test(e.id) && han.test(e.traditional) && !lessons.has(e.id), e.id + ' support glyph')
    assert(toneOf(e.pinyin), e.id + ' support pinyin')
    translated(e.meaning, e.id + ' support meaning')
  }

  const introduced = new Set<string>()
  for (const c of lessons.values()) {
    assert(han.test(c.id) && han.test(c.traditional) && han.test(c.radical), c.id + ' character glyph')
    assert(Number.isSafeInteger(c.strokes) && c.strokes > 0, c.id + ' stroke count')
    translated(c.mnemonic, c.id + ' mnemonic')
    if (c.origin) translated(c.origin, c.id + ' origin')
    assert(
      c.readings.length && new Set(c.readings.map((r) => r.id)).size === c.readings.length,
      c.id + ' readings',
    )
    for (const reading of c.readings) {
      assert.equal(reading.character, c.id, c.id + ' mismatched reading')
      assert.deepEqual(reading, sounds.get(reading.id), c.id + ' stale reading')
    }
    for (const part of c.parts) {
      assert(parts.has(part.id) && part.id !== c.id, c.id + ' invalid component ' + part.id)
      assert(['graphic', 'semantic', 'phonetic'].includes(part.role), c.id + ' invalid component role')
      const base = componentBase(part.id)
      if (lessons.has(base)) assert(introduced.has(base), base + ' must precede ' + c.id)
    }
    introduced.add(c.id)
    assert(c.words.length && new Set(c.words).size === c.words.length, c.id + ' vocabulary links')
    for (const word of c.words) {
      assert(vocab.has(word) && word.includes(c.id), c.id + ' invalid related word ' + word)
    }
    assert(c.examples.length && new Set(c.examples).size === c.examples.length, c.id + ' examples')
    for (const example of c.examples) {
      const sentence = lines.get(example)
      assert(
        sentence?.words.some((word) => c.words.includes(word)),
        c.id + ' unrelated example ' + example,
      )
    }
  }

  for (const word of vocab.values()) {
    translated(word.meaning, word.id + ' word meaning')
    assert(['simple', 'compound', 'other'].includes(word.formation), word.id + ' formation')
    const glyphs = [...word.id]
    let traditional = ''
    let expected = ''
    for (const [i, glyph] of glyphs.entries()) {
      const lesson = lessons.get(glyph)
      const extra = extras.get(glyph)
      assert(lesson || extra, word.id + ' missing character ' + glyph)
      traditional += lesson?.traditional ?? extra!.traditional
      const reading = readingForWord(word.id, lesson)
      const syllable = reading?.pinyin ?? extra?.pinyin
      assert(syllable, word.id + ' missing reading for ' + glyph)
      expected += neutralFinals.has(word.id) && i === glyphs.length - 1 ? neutral(syllable) : syllable
    }
    assert.equal(word.traditional, traditional, word.id + ' traditional form')
    assert.equal(word.pinyin, expected, word.id + ' inconsistent word pinyin')
  }
  for (const rule of rules.values()) {
    translated(rule.title, rule.id + ' grammar title')
    translated(rule.explanation, rule.id + ' grammar explanation')
    assert(
      data.sentences.some((line) => line.grammar.includes(rule.id)),
      rule.id + ' missing example',
    )
  }
  for (const line of lines.values()) {
    translated(line.translation, line.id + ' translation')
    assert(['。', '？', '！'].includes(line.punctuation), line.id + ' punctuation')
    assert(line.grammar.length && line.grammar.every((id) => rules.has(id)), line.id + ' grammar links')
    assert(line.words.length && line.words.every((id) => vocab.has(id)), line.id + ' word links')
    assert.equal(
      line.pinyin,
      line.words.map((id) => vocab.get(id)!.pinyin).join(' '),
      line.id + ' pinyin',
    )
  }

  for (const key of ['dialogues', 'passages'] as const) {
    for (const item of index(data[key], key).values()) {
      translated(item.title, item.id + ' title')
      assert(
        item.sentences.length && item.sentences.every((id) => lines.has(id)),
        item.id + ' sentence links',
      )
    }
  }
}

interface Attribution {
  version: number
  license: string
  review: string
  sources: { id: string; title: string; url: string; license: string; use: string }[]
  collections: Record<string, { sources: string[]; review: string }>
  history: Record<string, string>
  structure: Record<string, string>
  lexical: Record<string, string>
}

export function validateProvenance(manifest: Attribution = provenance, data = course) {
  assert.equal(manifest.version, 1, 'Unknown provenance version')
  required(manifest.license, 'course license')
  required(manifest.review, 'course review')
  const references = index(manifest.sources, 'sources')
  for (const source of references.values()) {
    required(source.title, source.id + ' title')
    required(source.license, source.id + ' license')
    required(source.use, source.id + ' use')
    assert.equal(new URL(source.url).protocol, 'https:', source.id + ' URL')
  }
  for (const name of [
    ...Object.keys(data),
    'dictionaryLabels',
    'wordContext',
    'reviewExamples',
    'englishGlosses',
    'wordTranslations',
  ]) {
    const collection = manifest.collections[name]
    assert(collection, 'Missing attribution for ' + name)
    required(collection.review, name + ' review')
    assert(
      collection.sources.length && collection.sources.every((id) => references.has(id)),
      name + ' sources',
    )
  }
  function citation(url: string, id: string, field: string) {
    required(url, id + ' ' + field + ' citation')
    const link = new URL(url)
    assert(
      link.protocol === 'https:' && decodeURIComponent(link.href).includes(id),
      id + ' ' + field + ' URL',
    )
  }
  for (const c of data.characters) {
    if (c.parts.length) citation(manifest.structure[c.id], c.id, 'structure')
    if (c.origin || c.parts.some((part) => part.role !== 'graphic')) {
      citation(manifest.history[c.id], c.id, 'history')
    }
  }
  for (const word of data.words) {
    if ([...word.id].length > 1) citation(manifest.lexical[word.id], word.traditional, 'lexical')
  }
}

export function validateReviewContexts() {
  const { wordContext, reviewExamples: snippets } = provenance.collections
  assert.equal(contextRows.length, wordContext.count)
  assert.equal(
    createHash('sha256')
      .update(readFileSync(new URL('../src/data/word-context.json', import.meta.url)))
      .digest('hex'),
    wordContext.sha256,
    'Review word data changed',
  )
  assert.equal(Object.keys(reviewExamples).length, snippets.count)
  const { englishGlosses, wordTranslations } = provenance.collections
  for (const [file, collection] of [
    ['english-glosses', englishGlosses],
    ['word-translations', wordTranslations],
  ] as const) {
    const bytes = readFileSync(new URL('../src/data/' + file + '.json', import.meta.url))
    assert.equal(createHash('sha256').update(bytes).digest('hex'), collection.sha256, file)
    assert.equal(Object.keys(JSON.parse(bytes.toString())).length, collection.count)
  }
  const localized = new Map(Object.entries(translations))
  assert.equal(new Set(contextRows.map(([id]) => id)).size, contextRows.length)
  for (const id of commonIds) {
    const bilingual = bilingualExample(id)
    const localizedRow = localized.get(id)
    assert.equal(!!localizedRow, !bilingual, id + ' unexpected translation coverage')
    const example = bilingual ?? wordExample(id)
    if (localizedRow) {
      assert([2, 5].includes(localizedRow.length), id + ' invalid translation row')
      assert.equal(example?.simplified, localizedRow[0], id + ' translation word changed')
      assert.equal(example?.es, localizedRow[1], id + ' translation changed')
    }
    assert(example && example.simplified.includes(id), id + ' missing review context')
    const length = [...example.simplified].length
    assert(length > 1 && length === [...example.traditional].length, id + ' misaligned review context')
    required(example.pinyin, id + ' context pinyin')
    required(example.en, id + ' context meaning')
    required(example.es ?? '', id + ' Spanish context meaning')
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  validateGraph()
  validateProvenance()
  validateReviewContexts()
  const list = provenance.collections.common
  const { withCounts, withoutCounts, idsSha256 } = list.frequency
  const dictionaryIds = new Set(commonRows.map(([id]) => id))
  const courseIds = new Set([...characters, ...support].map((c) => c.id))
  for (const item of index(dictionaryLabels, 'dictionary labels').values()) {
    const entry = commonById.get(item.id)
    assert(entry && !courseIds.has(item.id), item.id + ' dictionary label')
    assert.equal(item.pinyin, entry.pinyin, item.id + ' dictionary label reading')
    assert(
      item.traditional === item.id || entry.variants.includes(item.traditional),
      item.id + ' dictionary label variant',
    )
    translated(item.meaning, item.id + ' dictionary label')
  }
  assert.equal(createHash('sha256').update(JSON.stringify(facts)).digest('hex'), factsSource.rowsSha256)
  const glossBytes = readFileSync(new URL('../src/data/spanish-glosses.json', import.meta.url))
  assert.equal(createHash('sha256').update(glossBytes).digest('hex'), glossSource.sha256)
  const labeled = new Set([...courseIds, ...dictionaryLabels.map((c) => c.id), '铝'])
  const english = new Map(Object.entries(glosses))
  for (const { id, variants } of commonById.values()) {
    if (!labeled.has(id)) required(english.get(id) ?? '', id + ' missing English gloss')
    for (const form of [id, ...variants])
      assert(characterFacts.has(form), form + ' missing character facts')
    if (!labeled.has(id)) required(spanishGloss(id) ?? '', id + ' missing Spanish gloss')
  }
  assert.equal(list.count, 3500)
  assert.equal(dictionaryIds.size, list.count)
  assert.equal(withCounts + withoutCounts, list.count)
  assert.equal([...frequencyIds].length, list.count)
  assert.deepEqual(new Set(frequencyIds), dictionaryIds)
  assert.deepEqual(commonIds, dictionaryIds)
  assert.deepEqual(studyOrder, [...new Set([...introductoryIds, ...frequencyIds])])
  assert.equal(createHash('sha256').update(frequencyIds).digest('hex'), idsSha256)
  assert.equal(createHash('sha256').update(JSON.stringify(commonRows)).digest('hex'), list.rowsSha256)
  console.log('Common character list verified, entries=' + commonIds.size + ', ranked=' + withCounts)
  console.log('Validated curriculum structure and citations.')
  console.log(
    Object.entries(course)
      .map(([name, rows]) => name + '=' + rows.length)
      .join(', '),
  )
}
