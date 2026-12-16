import rows from './word-context.json' with { type: 'json' }
import translations from './word-translations.json' with { type: 'json' }
import { bilingualExample } from './contexts'

export type Usage = {
  simplified: string
  traditional: string
  pinyin: string
  en: string
  es?: string
}

// Each translation pins a specific word. Editorial examples also supply both
// scripts, pinyin and English when the automatic dictionary choice is unsuitable.
const localized = new Map(Object.entries(translations))
function example(id: string, entry: Usage): Usage {
  const row = localized.get(id)
  if (!row) return entry
  const [simplified, es, traditional, pinyin, en] = row
  if (traditional) return { simplified, es, traditional, pinyin, en }
  return simplified === entry.simplified ? { ...entry, es } : entry
}

const words = new Map<string, Usage>()
const related = new Map<string, Usage[]>()
for (const [id, simplified, traditional, pinyin, en] of rows) {
  const word = example(id, { simplified, traditional, pinyin, en })
  words.set(id, word)
  for (const character of new Set(word.simplified)) {
    const list = related.get(character) ?? []
    if (list.length < 3 && !list.some((w) => w.simplified === word.simplified)) list.push(word)
    related.set(character, list)
  }
}

export function wordExample(id: string) {
  return words.get(id)
}

export function lessonExamples(id: string) {
  const items: Usage[] = []
  for (const item of [bilingualExample(id), words.get(id), ...(related.get(id) ?? [])]) {
    if (item && !items.some((w) => w.simplified === item.simplified)) items.push(item)
    if (items.length === 3) break
  }
  return items
}
