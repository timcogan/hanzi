import { characters, grammar, sentences, words } from '../data'
import { commonIds } from '../data/commonIds'
import { cardKey, initialCard, newProgress, ratings, schedule, storedSkills } from './model'
import type { Card, Progress, Review, Settings } from './model'

const main = 'mandarin.progress.v1'
const backup = main + '.backup'
const unreadable = main + '.unreadable'
const empty = JSON.stringify(newProgress())
export const maxImportBytes = 8 * 1024 * 1024
// Detect stale state before overwriting newer progress saved in another tab.
let snapshot: string | null | undefined
let preserveOriginal = false

const ids = {
  character: new Set(characters.map((c) => c.id)),
  word: new Set(words.map((w) => w.id)),
  grammar: new Set(grammar.map((g) => g.id)),
  sentence: new Set(sentences.map((s) => s.id)),
}

function check(test: unknown): asserts test {
  if (!test) throw new Error('Invalid or unsupported Hanzi progress file')
}

// JSON.parse produces ordinary data. Reject unknown keys as well as missing fields.
function fields<T extends object>(value: T, keys: string[]) {
  check(value && typeof value === 'object' && !Array.isArray(value))
  check(Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key)))
}

function natural(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
}

function timestamp(at: number) {
  return natural(at) && at < 8.64e15
}

function validateSettings(s: Settings & { goal?: number; minutes?: number }) {
  check(s && typeof s === 'object' && !Array.isArray(s))
  // Older v1 profiles always stored both daily targets. Validate the pair
  // before dropping it, preserving actual study time in the separate time log.
  if (Object.hasOwn(s, 'goal') || Object.hasOwn(s, 'minutes')) {
    check(natural(s.goal) && s.goal > 0 && natural(s.minutes))
    delete s.goal
    delete s.minutes
    if (!Object.hasOwn(s, 'readingGoal')) s.readingGoal = commonIds.size
  }
  fields(s, Object.keys(newProgress().settings))
  check(['en', 'es'].includes(s.lang))
  check(['simplified', 'traditional'].includes(s.script))
  check(['system', 'dark', 'light'].includes(s.theme))
  check(typeof s.pinyin === 'boolean' && typeof s.translation === 'boolean')
  check(natural(s.readingGoal) && s.readingGoal > 0 && s.readingGoal <= commonIds.size)
}

function validateItem({ skill, id }: Card | Review) {
  check(typeof skill === 'string' && Object.hasOwn(storedSkills, skill))
  check(ids[storedSkills[skill]].has(id) || (skill === 'recognition' && commonIds.has(id)))
}

function characterSet(list: string[]) {
  check(Array.isArray(list) && list.length <= commonIds.size)
  const unique = new Set(list)
  check(unique.size === list.length)
  return unique
}

function decode(json: string): Progress {
  const p: Progress = JSON.parse(json)
  check(p && typeof p === 'object' && !Array.isArray(p))
  if (!Object.hasOwn(p, 'removedCharacters')) p.removedCharacters = []
  // A visit or review schedule alone cannot establish that the learner chose Done.
  if (!Object.hasOwn(p, 'completedCharacters')) p.completedCharacters = []
  const legacy = !Object.hasOwn(p, 'viewedCharacters')
  if (legacy) p.viewedCharacters = p.completedCharacters
  fields(p, Object.keys(newProgress()))
  check(p.version === 1)
  validateSettings(p.settings)

  check(p.time && typeof p.time === 'object' && !Array.isArray(p.time))
  for (const key of Object.keys(p.time)) {
    check(/^\d{4}-\d{2}-\d{2}$/.test(key) && natural(p.time[key]))
    check(new Date(key).toISOString().slice(0, 10) === key)
  }

  // Replay attempts to reject broken snapshots before replacing any local data.
  check(p.cards && typeof p.cards === 'object' && !Array.isArray(p.cards))
  const removed = characterSet(p.removedCharacters)
  const views = characterSet(p.viewedCharacters)
  const completed = characterSet(p.completedCharacters)
  const expected = new Map<string, Card>()
  for (const key of Object.keys(p.cards)) {
    const card = p.cards[key]
    validateItem(card)
    check(key === cardKey(card.id, card.skill) && timestamp(card.seen))
    const seed = initialCard(card.id, card.skill, card.seen)
    fields(card, Object.keys(seed))
    if (card.due !== null) {
      check(timestamp(card.due))
      if (storedSkills[card.skill] === 'character') removed.delete(card.id)
      if (!card.count) seed.due = card.due
    }
    expected.set(key, seed)
  }

  check(removed.size === 0)
  check(Array.isArray(p.history))
  for (const review of p.history) {
    fields(review, ['skill', 'id', 'rating', 'at'])
    validateItem(review)
    check(ratings.includes(review.rating) && timestamp(review.at))
    const key = cardKey(review.id, review.skill)
    const card = expected.get(key)
    check(card)
    expected.set(key, schedule(card, review.rating, review.at))
  }
  for (const [key, card] of expected) {
    for (const field of Object.keys(card) as (keyof Card)[]) {
      check(card[field] === p.cards[key]![field])
    }
  }

  for (const id of views) {
    check(commonIds.has(id) && expected.has(cardKey(id, 'recognition')))
  }
  // Done always schedules recognition, even if later removed from review.
  for (const id of completed) {
    check(views.has(id) && expected.get(cardKey(id, 'recognition'))?.due != null)
  }
  if (legacy) {
    // Queueing and rating can each create a card without opening the lesson.
    // Only unrated encounters with no schedule or a later enrollment are unambiguous.
    for (const card of expected.values()) {
      if (card.skill !== 'recognition' || card.count || !commonIds.has(card.id)) continue
      if (card.due === null || card.seen < card.due) views.add(card.id)
    }
    p.viewedCharacters = [...views]
  }
  return p
}

export function exportProgress(p: Progress): string {
  return JSON.stringify(p)
}

export function importProgress(json: string, previous?: Progress): Progress {
  // Also protect non-UI callers. Files are bounded before opening them in Settings.
  check(typeof json === 'string' && json.length <= maxImportBytes)
  check(new TextEncoder().encode(json).length <= maxImportBytes)
  const parsed = decode(json)
  return previous ? replaceProgress(previous, parsed) : parsed
}

export function loadProgress(): Progress {
  snapshot = undefined
  preserveOriginal = false
  try {
    const raw = localStorage.getItem(main)
    snapshot = raw
    if (raw === null) return newProgress()
    try {
      return decode(raw)
    } catch {
      // Preserve the original even if the UI automatically saves on startup.
      preserveOriginal = true
      try {
        localStorage.setItem(unreadable, raw)
        preserveOriginal = false
      } catch {
        // The recovery slot may still be readable when the quota is exhausted.
      }
      return restoreProgress()
    }
  } catch {
    // Private mode may disable storage altogether.
    return newProgress()
  }
}

function requireCurrentSnapshot() {
  check(localStorage.getItem(main) === (snapshot ?? null))
}

function writeProgress(p: Progress) {
  check(!preserveOriginal)
  const next = exportProgress(p)
  requireCurrentSnapshot()
  if (snapshot === next || (snapshot === null && next === empty)) return
  localStorage.setItem(main, next)
  snapshot = next
}

export function saveProgress(p: Progress): boolean {
  try {
    writeProgress(p)
    return true
  } catch {
    return false
  }
}

// Write through before changing the screen. Recover the previous backup if the
// new main record would exceed quota. Web Storage has no multi-key transaction.
function replaceProgress(previous: Progress, next: Progress): Progress {
  check(!preserveOriginal)
  requireCurrentSnapshot()
  const oldBackup = localStorage.getItem(backup)
  const replacement = exportProgress(previous)
  localStorage.setItem(backup, replacement)
  try {
    writeProgress(next)
  } catch (error) {
    if (localStorage.getItem(backup) === replacement) {
      if (oldBackup === null) localStorage.removeItem(backup)
      else localStorage.setItem(backup, oldBackup)
    }
    throw error
  }
  return next
}

export function resetProgress(p: Progress): Progress {
  return replaceProgress(p, newProgress())
}

export function eraseProgress(): Progress {
  requireCurrentSnapshot()
  // Scope deletion to this app's progress. Keep the offline course and other apps intact.
  localStorage.removeItem(backup)
  localStorage.removeItem(unreadable)
  localStorage.removeItem(main)
  snapshot = null
  preserveOriginal = false
  return newProgress()
}

export function hasBackup(): boolean {
  try {
    return localStorage.getItem(backup) !== null
  } catch {
    return false
  }
}

export function restoreProgress(): Progress {
  const json = localStorage.getItem(backup)
  if (json === null) throw new Error('No backup available')
  return decode(json)
}
