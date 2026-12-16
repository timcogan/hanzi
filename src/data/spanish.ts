import entries from './spanish-glosses.json' with { type: 'json' }

// One sense per character, independent of its reading. See docs/SPANISH.md.
const glosses = new Map<string, string>(Object.entries(entries))

export function spanishGloss(id: string) {
  return glosses.get(id)
}
