import english from './english-glosses.json' with { type: 'json' }
import { spanishGloss } from './spanish'
import rows from './common-data.json' with { type: 'json' }
export { dictionaryLabels } from './dictionaryLabels'
export { commonIds } from './commonIds'

export interface CommonCharacter {
  id: string
  pinyin: string
  readings: string[]
  definition: string
  variants: string[]
}

export const common: CommonCharacter[] = rows.map(([id, pinyin, definition, variants]) => ({
  id,
  pinyin: pinyin.split(' ')[0],
  readings: pinyin.split(' '),
  // Unihan 17 mixes up 氢 and 氨. Use the CC-CEDICT sense for 氫/氢.
  definition:
    id === '氢'
      ? 'hydrogen'
      : // Show the hexagram number on devices without Yijing glyphs.
        definition.replace(/[\u4DC0-\u4DFF]/gu, (symbol) => String(symbol.charCodeAt(0) - 0x4dc0 + 1)),
  variants: Array.from(variants),
}))
export const commonById = new Map(common.map((entry) => [entry.id, entry]))

const illustratedGlosses = new Map(Object.entries(english))

// One study sense per illustrated character, separate from the raw dictionary
// entry. Unihan has no English kDefinition for 铝.
export function studyGloss(id: string) {
  if (id === '铝') return { en: 'aluminum', es: 'aluminio' }
  const en = illustratedGlosses.get(id)
  const es = spanishGloss(id)
  return en && es ? { en, es } : undefined
}
