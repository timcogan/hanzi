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
  definition,
  variants: Array.from(variants),
}))
export const commonById = new Map(common.map((entry) => [entry.id, entry]))
