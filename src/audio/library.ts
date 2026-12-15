import { characters } from '../data/characters'
import { readings, support, words } from '../data/lexicon'
import type { Lang } from '../data/types'
import type { LexicalTone } from './pitch'

export const bases =
  'ba bu cao cha da dai fu hao he hen huo ji jin jing kou li liang lin ma ming mu ni pa qi qing ren ri san shan shang shi shu shui si tian tou wo xiang xiao xin yan yi you yue zhe'.split(
    ' ',
  )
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
        : base.match(/[iou](?!.*[iou])/)?.[0]
  return main ? base.replace(main, main + toneMarks[tone]).normalize('NFC') : base
}

export const syllables = bases.flatMap((base) =>
  tones.map((tone) => ({
    base,
    tone,
    pinyin: marked(base, tone),
    file: base + tone + '.mp3',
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
const synthetic = new Set(
  '日月 小山 青草 清水 大夫 这是木头。 这里有树木。 山很大。 我喝水。 火很大。 这是火山。 今天是几月几日？ 今天是三月一日。 月亮很大。 我喝一口水。 这里有人吗？ 山上有树林。 火很小。 明天喝茶吗？ 今天天气很好。 你好！ 你好吗？ 我很好。 这是茶。 我有水。 你想喝水吗？ 我想喝水。 我不想喝水。 我想喝茶。 我今天想喝茶。 山上有青草。 水很清。 今天是晴天。 我今天心情很好。 请喝茶。 你的眼睛很大。 你有茶吗？ 我有茶。 你是大夫吗？ 我是大夫。'.split(
    ' ',
  ),
)

export function clipFor(text: string, pinyin?: string) {
  const key = Array.from(text, (c) => simplified.get(c) ?? c).join('')
  const sound = (pinyin || primary.get(key) || text).normalize('NFC').toLowerCase().trim()
  if (
    text === pinyin ||
    primary.get(key) === sound ||
    readings.some((r) => r.character === key && r.pinyin === sound)
  ) {
    const sample = syllables.find((s) => s.pinyin === sound)
    if (sample) return { file: sample.file, native: true }
  }
  if (
    nativeWords.has(key) &&
    (!pinyin || words.some((w) => w.id === key && w.pinyin === sound.replaceAll(' ', '')))
  ) {
    return { file: key + '.mp3', native: true }
  }
  if (synthetic.has(key)) return { file: 'tts-' + key + '.mp3', native: false }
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
