import { studyOrder } from '../data/commonIds'
import { getCard, reviewCards, skills, type Progress } from './model'

export * from './model'
export * from './storage'

function selectCharacters(limit: number, start: number, skip: (id: string) => boolean) {
  const next: string[] = []
  for (let i = 0; i < studyOrder.length && next.length < limit; i++) {
    const id = studyOrder[(start + i) % studyOrder.length]
    if (!skip(id)) next.push(id)
  }
  return next
}

// Continue from the open lesson, wrapping once to pick up earlier gaps.
export function nextCharacters(p: Progress, limit = 1, after?: string): string[] {
  const start = after === undefined ? 0 : studyOrder.indexOf(after) + 1
  const completed = new Set(p.completedCharacters)
  return selectCharacters(limit, start, (id) => completed.has(id))
}

export function nextUnpracticed(p: Progress, limit = 1): string[] {
  const viewed = new Set(p.viewedCharacters)
  return selectCharacters(limit, 0, (id) => viewed.has(id) || !!getCard(p, id)?.count)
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
