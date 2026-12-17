import { commonIds } from '../data/commonIds'

export const skills = {
  recognition: 'character',
  meaning: 'character',
  pronunciation: 'character',
  tone: 'character',
  speaking: 'character',
  structure: 'character',
  wordSound: 'word',
  hearWord: 'word',
  vocabulary: 'word',
  recall: 'word',
  grammar: 'grammar',
  construction: 'sentence',
} as const

export type Skill = keyof typeof skills
const characterSkills = (Object.keys(skills) as Skill[]).filter((skill) => skills[skill] === 'character')
// Version 1 backups can contain retired exercises. Keep their original history
// and schedules for validation and export, but never offer them for practice.
export const storedSkills = { ...skills, listening: 'sentence' } as const
export type StoredSkill = keyof typeof storedSkills
export const ratings = ['again', 'hard', 'good', 'easy'] as const
export type Rating = (typeof ratings)[number]
export type Stage = 'new' | 'encountered' | 'practiced' | 'retained' | 'mastered'

export interface Settings {
  lang: 'en' | 'es'
  script: 'simplified' | 'traditional'
  theme: 'light' | 'dark' | 'system'
  pinyin: boolean
  translation: boolean
  readingGoal: number
}

export interface Card {
  id: string
  skill: StoredSkill
  seen: number
  first: number | null
  last: number | null
  due: number | null
  count: number
  interval: number
  streak: number
  ease: number
}

export interface Review {
  id: string
  skill: StoredSkill
  rating: Rating
  at: number
}

export interface Progress {
  version: 1
  settings: Settings
  cards: Record<string, Card>
  removedCharacters: string[]
  viewedCharacters: string[]
  completedCharacters: string[]
  history: Review[]
  time: Record<string, number>
}

export function newProgress(): Progress {
  return {
    version: 1,
    settings: {
      lang: 'en',
      script: 'simplified',
      theme: 'system',
      pinyin: true,
      translation: true,
      readingGoal: commonIds.size,
    },
    cards: {},
    removedCharacters: [],
    viewedCharacters: [],
    completedCharacters: [],
    history: [],
    time: {},
  }
}

export const day = 86_400_000

export function localDay(at = Date.now()): string {
  const date = new Date(at)
  const pad = (n: number) => String(n).padStart(2, '0')
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}

export function cardKey(id: string, skill: StoredSkill): string {
  return skill + ':' + id
}

export function getCard(p: Progress, id: string, skill: Skill = 'recognition'): Card | undefined {
  return p.cards[cardKey(id, skill)]
}

export function initialCard(id: string, skill: StoredSkill, at: number): Card {
  return {
    id,
    skill,
    seen: at,
    first: null,
    last: null,
    due: null,
    count: 0,
    interval: 0,
    streak: 0,
    ease: 2.5,
  }
}

function put(p: Progress, card: Card): Progress {
  return { ...p, cards: { ...p.cards, [cardKey(card.id, card.skill)]: card } }
}

export function encounter(
  p: Progress,
  id: string,
  skill: Skill = 'recognition',
  at = Date.now(),
): Progress {
  return getCard(p, id, skill) ? p : put(p, initialCard(id, skill, at))
}

export function isInReview(p: Progress, id: string): boolean {
  return (
    !p.removedCharacters.includes(id) &&
    characterSkills.some((skill) => getCard(p, id, skill)?.due != null)
  )
}

// Keep the skill schedules intact. Studying a removed character can still
// update its history, but resuming reviews requires an explicit choice.
export function removeFromReview(p: Progress, id: string): Progress {
  return isInReview(p, id) ? { ...p, removedCharacters: [...p.removedCharacters, id] } : p
}

// Undo a removal without adding a recognition task to a tone-only schedule.
export function restoreToReview(p: Progress, id: string): Progress {
  if (!p.removedCharacters.includes(id)) return p
  return { ...p, removedCharacters: p.removedCharacters.filter((removed) => removed !== id) }
}

export function enqueue(
  p: Progress,
  id: string,
  skill: Skill = 'recognition',
  at = Date.now(),
): Progress {
  if (skills[skill] === 'character') p = restoreToReview(p, id)
  const card = getCard(p, id, skill) ?? initialCard(id, skill, at)
  // Don't destroy the schedule of a card already in the queue.
  return card.due === null ? put(p, { ...card, due: at }) : p
}

// Track the canonical lesson ID independently of script, language and review activity.
export function viewLesson(p: Progress, id: string, at = Date.now()): Progress {
  if (!commonIds.has(id) || p.viewedCharacters.includes(id)) return p
  const seen = encounter(p, id, 'recognition', at)
  return { ...seen, viewedCharacters: [...seen.viewedCharacters, id] }
}

// Only Done advances the path. Repeating it can restore a removed review.
export function completeCharacter(p: Progress, id: string, at = Date.now()): Progress {
  if (!commonIds.has(id)) return p
  const updated = enqueue(viewLesson(p, id, at), id, 'recognition', at)
  if (updated.completedCharacters.includes(id)) return updated
  return { ...updated, completedCharacters: [...updated.completedCharacters, id] }
}

// Four choices correspond to SM-2 qualities 2, 3, 4 and 5. See docs/REVIEW.md.
const easeChange = { again: -0.32, hard: -0.14, good: 0, easy: 0.1 }

export function schedule(card: Card, rating: Rating, at: number): Card {
  const attempt: Card = { ...card, count: card.count + 1, first: card.first ?? at }
  const failed = rating === 'again'
  // Cramming can reveal lapses but cannot inflate a successful review interval.
  if (failed || card.last === null || card.due === null || at >= card.due) {
    const streak = failed ? 0 : card.streak + 1
    const interval = failed
      ? 10 / 1440
      : streak === 1
        ? 1
        : streak === 2
          ? 6
          : Math.min(3650, Math.ceil(card.interval * card.ease))
    const ease = Math.round(100 * (card.ease + easeChange[rating])) / 100
    attempt.streak = streak
    attempt.interval = interval
    attempt.ease = Math.max(1.3, Math.min(3, ease))
    attempt.last = at
    attempt.due = at + interval * day
  }
  return attempt
}

export function rate(p: Progress, id: string, skill: Skill, rating: Rating, at = Date.now()): Progress {
  const card = getCard(p, id, skill) ?? initialCard(id, skill, at)
  const updated = put(p, schedule(card, rating, at))
  return { ...updated, history: [...p.history, { id, skill, rating, at }] }
}

export function retention(card: Card, at = Date.now()): number {
  if (!card.streak || card.last === null || !card.interval) return 0
  const elapsed = Math.max(0, at - card.last)
  return 0.9 ** (elapsed / (day * card.interval))
}

export function stage(card?: Card, at = Date.now()): Stage {
  if (!card) return 'new'
  if (!card.count) return 'encountered'
  if (card.streak < 2 || retention(card, at) < 0.8) return 'practiced'
  return card.streak >= 4 && card.interval >= 30 ? 'mastered' : 'retained'
}

export function readingProgress(p: Progress) {
  return { learned: p.viewedCharacters.length, goal: p.settings.readingGoal }
}

export function activeCards(p: Progress) {
  return Object.values(p.cards).filter((card): card is Card & { skill: Skill } =>
    Object.hasOwn(skills, card.skill),
  )
}

export function reviewCards(p: Progress) {
  const removed = new Set(p.removedCharacters)
  return activeCards(p).filter(
    (card): card is Card & { skill: Skill; due: number } =>
      card.due !== null && (skills[card.skill] !== 'character' || !removed.has(card.id)),
  )
}

export function due(p: Progress, at = Date.now()) {
  return reviewCards(p)
    .filter((card) => card.due <= at)
    .sort((a, b) => retention(a, at) - retention(b, at) || a.due! - b.due!)
}

export function addSeconds(p: Progress, seconds: number, at = Date.now()): Progress {
  const key = localDay(at)
  if (!Number.isFinite(seconds) || seconds < 1) return p
  const total = (p.time[key] ?? 0) + Math.floor(seconds)
  if (!Number.isSafeInteger(total)) return p
  return { ...p, time: { ...p.time, [key]: total } }
}

export function today(p: Progress, at = Date.now()) {
  const key = localDay(at)
  const firstPractice = new Map<string, number>()
  for (const card of Object.values(p.cards)) {
    if (storedSkills[card.skill] === 'character' && card.first !== null) {
      firstPractice.set(card.id, Math.min(firstPractice.get(card.id) ?? Infinity, card.first))
    }
  }
  return {
    characters: [...firstPractice.values()].filter((first) => localDay(first) === key).length,
    reviews: p.history.filter((review) => localDay(review.at) === key).length,
    seconds: p.time[key] ?? 0,
  }
}
