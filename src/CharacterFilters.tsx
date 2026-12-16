import { useMemo } from 'react'
import { useApp } from './context'
import { components } from './data'
import { characterFacts } from './data/characterFacts'
import { componentShape } from './data/guidedVariants'
import { common, type CommonCharacter } from './data/common'
import { compactTraditional, han } from './graph'

export function matchesStructure(id: string, shown: string, part: string, strokes: string): boolean {
  if (!part && !strokes) return true
  // A card may show multiple traditional variants together. In that case
  // use the base form for both filters, never a mix of different variants.
  const form = characterFacts.has(shown) ? shown : id
  const facts = characterFacts.get(form)
  if (!facts || (strokes && facts.strokes !== Number(strokes))) return false
  if (!part || facts.radical === part || facts.parts.includes(part)) return true
  // Guided lessons also name familiar shapes, such as 月 for ⺝ in 青.
  return form === id && !!han[id]?.parts.some((p) => p.id === part)
}

// A character can also be a component. Keep exact matches in either script
// first, then show the component in the active script, all in study order.
export function searchByGlyph<T extends Pick<CommonCharacter, 'id' | 'variants'>>(
  entries: T[],
  glyph: string,
  traditional: boolean,
) {
  const exact: T[] = []
  const related: T[] = []
  for (const entry of entries) {
    const { id, variants } = entry
    if (id === glyph || variants.includes(glyph)) {
      exact.push(entry)
    } else {
      const form = traditional ? compactTraditional(id, variants) : id
      if (matchesStructure(id, form, glyph, '')) related.push(entry)
    }
  }
  return exact.concat(related)
}

function choices(traditional: boolean) {
  const counts = new Set<number>()
  const frequency = new Map<string, number>()
  for (const { id, variants } of common) {
    const form = traditional ? compactTraditional(id, variants) : id
    const { strokes, radical, parts } = characterFacts.get(form)!
    counts.add(strokes)
    for (const part of new Set([radical, ...parts])) {
      frequency.set(part, (frequency.get(part) ?? 0) + 1)
    }
  }
  // Only these two lesson components change form in their host characters.
  // For example, 你 contains 尔 even when studying traditional characters.
  const named = components.map(({ id, meaning }) => ({
    id: componentShape(id, traditional),
    meaning,
  }))
  for (const { id } of named) frequency.delete(id)
  // Keep the native picker manageable on a phone. Include the most frequent
  // additional shapes and dictionary radicals alongside all the named parts.
  const other = [...frequency]
    .filter(([, count]) => count >= 15)
    .sort((a, b) => b[1] - a[1])
    .map(([part]) => part)
  return { counts: [...counts].sort((a, b) => a - b), named, other }
}

export function CharacterFilters({
  part,
  strokes,
  setPart,
  setStrokes,
}: {
  part: string
  strokes: string
  setPart: (part: string) => void
  setStrokes: (strokes: string) => void
}) {
  const { s, t, lang, local } = useApp()
  const { counts, named, other } = useMemo(() => choices(s.script === 'traditional'), [s.script])
  return (
    <>
      <select aria-label={t('strokes')} value={strokes} onChange={(e) => setStrokes(e.target.value)}>
        <option value="">{t('strokes')}</option>
        {counts.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
      <select aria-label={t('components')} value={part} onChange={(e) => setPart(e.target.value)}>
        <option value="">{t('components')}</option>
        <optgroup label={local('Lesson components', 'Componentes de las lecciones')}>
          {named.map(({ id, meaning }) => (
            <option key={id} value={id}>
              {id} · {meaning[lang]}
            </option>
          ))}
        </optgroup>
        <optgroup label={local('Radicals and shapes', 'Radicales y formas')}>
          {other.map((id) => (
            <option lang="zh" key={id} value={id}>
              {id}
            </option>
          ))}
        </optgroup>
      </select>
    </>
  )
}
