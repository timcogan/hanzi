import nativeIndex from './nativeIndex.json' with { type: 'json' }
import syntheticIndex from './syntheticIndex.json' with { type: 'json' }
import { characters } from '../data/characters'
import { readings, support, words } from '../data/lexicon'
import type { Lang } from '../data/types'
import type { LexicalTone } from './pitch'

// Remove lexical tone marks without losing the diaeresis in nü and lü.
const files = new Map(Object.entries(nativeIndex))
const baseOf = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0304\u0301\u030c\u0300]/g, '')
    .normalize('NFC')
export const bases = [...new Set([...files.keys()].map(baseOf))].sort()
export const tones = [1, 2, 3, 4] as const
const toneMarks = ['', '\u0304', '\u0301', '\u030c', '\u0300']
export function marked(base: string, tone: LexicalTone) {
  // Pinyin gives priority to a, then e, then ou. Otherwise mark the last vowel.
  const main = base.includes('a')
    ? 'a'
    : base.includes('e')
      ? 'e'
      : base.includes('ou')
        ? 'o'
        : base.match(/[iouü](?!.*[iouü])/)?.[0]
  return main ? base.replace(main, main + toneMarks[tone]).normalize('NFC') : base
}

export const syllables = bases.flatMap((base) =>
  tones.map((tone) => ({
    base,
    tone,
    pinyin: marked(base, tone),
    file: files.get(marked(base, tone))!,
  })),
)

const simplified = new Map([...characters, ...support].map((c) => [c.traditional, c.id]))
const primary = new Map([
  ...characters.map((c) => [c.id, c.readings[0].pinyin] as const),
  ...support.map((c) => [c.id, c.pinyin] as const),
])
const nativeWords = new Set(
  '今天 吗 大人 天气 山水 心情 明天 晴天 月亮 木头 树木 树林 火山 的 眼睛 这里'.split(' '),
)
const synthetic: Record<string, string | Record<string, string>> = syntheticIndex

export function clipFor(text: string, pinyin?: string) {
  const key = Array.from(text, (c) => simplified.get(c) ?? c).join('')
  const sound = (pinyin || primary.get(key) || text).normalize('NFC').toLowerCase().trim()
  if (
    text === pinyin ||
    primary.get(key) === sound ||
    readings.some((r) => r.character === key && r.pinyin === sound)
  ) {
    const file = files.get(sound)
    if (file) return { file, native: true }
  }
  const reading = sound.replaceAll(' ', '')
  if (nativeWords.has(key) && (!pinyin || words.some((w) => w.id === key && w.pinyin === reading))) {
    return { file: key + '.mp3', native: true }
  }
  if (!Object.hasOwn(synthetic, key)) return undefined
  const entry = synthetic[key]
  if (typeof entry === 'string') {
    if (!pinyin || entry === reading) return { file: 'tts-' + key + '.mp3', native: false }
  } else if (pinyin && Object.hasOwn(entry, reading)) {
    // Never guess a reading when the same text appears with different tones.
    return { file: entry[reading], native: false }
  }
  return undefined
}

export function hasRecording(text: string, pinyin?: string) {
  return clipFor(text, pinyin)?.native ?? false
}
export function hasAudio(text: string, pinyin?: string) {
  return Boolean(clipFor(text, pinyin))
}
export function audioSource(lang: Lang, text: string, pinyin?: string) {
  const clip = clipFor(text, pinyin)
  if (!clip) return lang === 'es' ? 'Síntesis del dispositivo' : 'Device synthesis'
  if (clip.native) return lang === 'es' ? 'Voz nativa' : 'Native speaker'
  return lang === 'es' ? 'Voz sintética' : 'Synthetic voice'
}
