import rows from './character-facts.json' with { type: 'json' }

export interface CharacterFacts {
  strokes: number
  radical: string
  parts: string[]
  layout: 'left-right' | 'top-bottom' | 'surround' | null
}

// One-level graphic descriptions. Keep repeated components and supplementary
// code points intact. A dictionary radical need not be one of the visible parts.
function describe(ids: string): Pick<CharacterFacts, 'parts' | 'layout'> {
  if (!ids) return { parts: [], layout: null }
  const [operator, ...parts] = [...ids]
  if ('⿰⿲'.includes(operator)) return { parts, layout: 'left-right' }
  if ('⿱⿳'.includes(operator)) return { parts, layout: 'top-bottom' }
  return { parts, layout: 'surround' }
}

type Row = [glyph: string, strokes: number, radical: string, ids: string]

// Key by the displayed glyph, including separately encoded traditional forms.
export const characterFacts: ReadonlyMap<string, CharacterFacts> = new Map(
  (rows as Row[]).map(([id, strokes, radical, ids]) => [id, { strokes, radical, ...describe(ids) }]),
)
