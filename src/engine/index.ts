import { studyOrder } from '../data/commonIds'
import { getCard, reviewCards, skills, type Progress } from './model'

export * from './model'
export * from './storage'

function unviewed(p: Progress, limit: number, start: number, skipPracticed: boolean) {
  const next: string[] = []
  const viewed = new Set(p.viewedCharacters)
  for (let i = 0; i < studyOrder.length && next.length < limit; i++) {
    const id = studyOrder[(start + i) % studyOrder.length]
    if (viewed.has(id) || (skipPracticed && getCard(p, id)?.count)) continue
    next.push(id)
  }
  return next
}

// Continue from the open lesson, wrapping once to pick up earlier gaps.
export function nextCharacters(p: Progress, limit = 1, after?: string): string[] {
  const start = after === undefined ? 0 : studyOrder.indexOf(after) + 1
  return unviewed(p, limit, start, false)
}

export function nextUnpracticed(p: Progress, limit = 1): string[] {
  return unviewed(p, limit, 0, true)
}

// Count each selected character once, even if several skills are scheduled.
export function reviewCharacterIds(p: Progress) {
  const selected = new Set(
    reviewCards(p)
      .filter((c) => skills[c.skill] === 'character')
      .map((c) => c.id),
  )
  return studyOrder.filter((id) => selected.has(id))
}
