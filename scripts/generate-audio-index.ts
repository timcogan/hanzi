import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import synthetic from '../public/audio/synthetic.json' with { type: 'json' }
import { sentences, words } from '../src/data'
import { studyOrder } from '../src/data/commonIds'
import { lessonExamples } from '../src/data/lessonContexts'
import { toneOf } from '../src/data/pinyin'
import { reviewExamples } from '../src/data/reviewExamples'

// The lessons show lexical tones. A synthesis prompt can contain tone sandhi.
// Use the prompt's syllable boundaries even for joined pinyin such as zhèlǐ.
function matchesPrompt(text: string, pinyin: string, spoken: string) {
  const syllables = spoken.split(' ')
  const bases = syllables.map((s) => s.slice(0, -1).replace('v', 'ü'))
  const plain = pinyin
    .normalize('NFD')
    .replace(/[\u0304\u0301\u030c\u0300]/gu, '')
    .normalize()
  if (bases.join('') !== plain) return false
  let offset = 0
  const tones = bases.map((base) => {
    const start = offset
    offset += base.length
    return toneOf(pinyin.slice(start, offset))
  })
  const chars = Array.from(text)
  return tones.every((tone, i) => {
    const heard = Number(syllables[i].at(-1))
    const next = tones[i + 1]
    if (tone === heard) return true
    if (tone === 3 && next === 3) return heard === 2
    if (chars[i] === '不' && tone === 4 && next === 4) return heard === 2
    if (chars[i] === '一' && tone === 1 && next && next <= 4) return heard === (next === 4 ? 2 : 4)
    return false
  })
}

export function buildAudioIndex() {
  const readings = new Map<string, Set<string>>()
  function include(text: string, pinyin: string) {
    const choices = readings.get(text) ?? new Set<string>()
    choices.add(pinyin.normalize().toLowerCase().replaceAll(' ', ''))
    readings.set(text, choices)
  }
  for (const w of words) include(w.id, w.pinyin)
  for (const s of sentences) include(s.words.join('') + s.punctuation, s.pinyin)
  for (const e of Object.values(reviewExamples)) include(e.simplified, e.pinyin)
  for (const id of studyOrder) {
    for (const e of lessonExamples(id)) include(e.simplified, e.pinyin)
  }

  const index: Record<string, string | Record<string, string>> = {}
  for (const { text, spoken, file } of synthetic.clips) {
    const options = readings.get(text)
    assert.ok(options, text)
    assert.equal(spoken.split(' ').length, Array.from(text.replace(/[。？！]/g, '')).length, text)
    const matches = [...options].filter((pinyin) => matchesPrompt(text, pinyin, spoken))
    assert.equal(matches.length, 1, text + ' must match exactly one reading for ' + spoken)
    const [reading] = matches
    if (options.size === 1) {
      assert.equal(file, 'tts-' + text + '.mp3')
      assert.ok(!index[text], file)
      index[text] = reading
    } else {
      const variants = (index[text] ??= {})
      assert.ok(typeof variants === 'object' && !variants[reading], file)
      variants[reading] = file
    }
  }
  return index
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  writeFileSync(
    new URL('../src/audio/syntheticIndex.json', import.meta.url),
    JSON.stringify(buildAudioIndex(), null, 2) + '\n',
  )
}
