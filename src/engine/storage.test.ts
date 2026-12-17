import assert from 'node:assert/strict'
import { test } from 'node:test'
import { grammar, sentences, words } from '../data'
import { introductoryIds } from '../data/commonIds'
import {
  activeCards,
  addSeconds,
  completeCharacter,
  day,
  due,
  encounter,
  enqueue,
  eraseProgress,
  exportProgress,
  hasBackup,
  importProgress,
  isInReview,
  loadProgress,
  maxImportBytes,
  newProgress,
  nextCharacters,
  nextUnpracticed,
  rate,
  removeFromReview,
  resetProgress,
  restoreProgress,
  saveProgress,
  viewLesson,
} from './index'

const start = new Date(2026, 0, 19, 16).getTime()

function sample() {
  let p = newProgress()
  p.settings.lang = 'es'
  p.settings.script = 'traditional'
  p.settings.theme = 'dark'
  p.settings.readingGoal = 250
  p = rate(p, '木', 'recognition', 'easy', start)
  p = rate(p, '木', 'recognition', 'good', start + day)
  p = rate(p, '月', 'tone', 'again', start + day)
  p = rate(p, words[0]!.id, 'recall', 'good', start + day)
  p = rate(p, grammar[0]!.id, 'grammar', 'hard', start + day)
  p = rate(p, sentences[0]!.id, 'construction', 'good', start + day)
  p = encounter(p, '日')
  p = enqueue(p, '山')
  return addSeconds(p, 321, start)
}

test('exports preserve independent skills, history, settings, time and manual queue', () => {
  const p = sample()
  assert.deepEqual(importProgress(exportProgress(p)), p)
})

test('legacy daily targets migrate without changing study time, review selection or reading target', () => {
  const current = removeFromReview(sample(), '木')
  const legacy = { ...current, settings: { ...current.settings, goal: 3, minutes: 15 } }
  const migrated = importProgress(JSON.stringify(legacy))
  assert.deepEqual(migrated, current)
  assert.deepEqual(importProgress(exportProgress(migrated)), current)
  for (const extra of [
    { goal: 1 },
    { minutes: 0 },
    { goal: 0, minutes: 1 },
    { goal: '3', minutes: 1 },
    { goal: 3, minutes: 1.5 },
    { goal: 3, minutes: -1 },
    { goal: 3, minutes: null },
    { goal: 3, minutes: 1, unknown: true },
  ]) {
    const settings = { ...current.settings, ...extra }
    assert.throws(() => importProgress(JSON.stringify({ ...current, settings })))
  }
})

test('old sentence listening records survive backups without generating practice or due reviews', () => {
  const json = exportProgress(rate(newProgress(), 'water', 'construction', 'good', start)).replaceAll(
    'construction',
    'listening',
  )
  const restored = importProgress(json)
  assert.equal(exportProgress(restored), json)
  assert.deepEqual(activeCards(restored), [])
  assert.deepEqual(due(restored, start + day), [])
  const current = enqueue(restored, 'water', 'construction', start)
  assert.deepEqual(
    due(current, start + day).map((c) => c.skill),
    ['construction'],
  )
  assert.throws(() => importProgress(json.replaceAll('water', 'unknown-sentence')))
})

test('invalid files fail validation before any recovery point can be replaced', () => {
  const p = sample()
  for (const broken of [
    null,
    {},
    { ...p, version: 2 },
    { ...p, cards: [] },
    { ...p, settings: { ...p.settings, script: 'bogus' } },
    { ...p, settings: { ...p.settings, goal: -1 } },
    { ...p, time: { '2026-02-30': 1 } },
    { ...p, history: p.history.slice(1) },
    { ...p, history: [...p.history, { ...p.history[0], rating: 'yep' }] },
    { ...p, cards: { ...p.cards, 'tone:月': { ...p.cards['tone:月'], interval: 2 } } },
    rate(newProgress(), '木', 'recognition', 'good', 8.64e15 - 1),
    enqueue(p, 'nonexistent'),
  ]) {
    assert.throws(() => importProgress(JSON.stringify(broken)))
  }
  assert.throws(() => importProgress('[broken'))
  assert.throws(() => importProgress(exportProgress(p).replace('"cards":{', '"cards":{"__proto__":{},')))
})

test('imports reject oversized JSON even when the decoded object would be valid', () => {
  const json = exportProgress(sample())
  assert.throws(() => importProgress(json.padEnd(maxImportBytes + 1)))
  // Measure UTF-8 bytes even for a shorter string containing Han glyphs.
  assert.ok(json.length < new TextEncoder().encode(json).length)
  assert.throws(() => importProgress(json.padEnd(maxImportBytes)))
})

test('conflicting tabs, corrupt data and failed imports cannot silently replace saved progress', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  const main = 'mandarin.progress.v1'
  const backup = main + '.backup'
  const unreadable = main + '.unreadable'
  const saved = sample()
  const incoming = exportProgress(rate(saved, '木', 'pronunciation', 'good', start))
  const data = new Map([
    [main, exportProgress(saved)],
    [backup, exportProgress(newProgress())],
    ['other-app', 'unrelated'],
  ])
  let reject = ''
  const store = {
    getItem: (key: string) => data.get(key) ?? null,
    removeItem: (key: string) => data.delete(key),
    setItem: (key: string, value: string) => {
      if (key === reject) throw new Error('quota exceeded')
      data.set(key, value)
    },
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })

  assert.deepEqual(loadProgress(), saved)
  const initial = new Map(data)
  for (reject of [main, backup]) {
    assert.throws(() => importProgress(incoming, saved))
    assert.throws(() => resetProgress(saved))
    assert.deepEqual(data, initial)
  }
  reject = ''
  data.set(main, incoming)
  const changed = new Map(data)
  assert.throws(() => importProgress(exportProgress(saved), saved))
  assert.throws(() => resetProgress(saved))
  assert.throws(() => eraseProgress())
  assert.equal(saveProgress(restoreProgress()), false)
  assert.deepEqual(data, changed)

  // A full store can still yield a usable backup. The automatic save after
  // first paint must leave the only copy of the unreadable record intact.
  data.set(main, 'damaged')
  data.set(backup, exportProgress(saved))
  reject = unreadable
  assert.deepEqual(loadProgress(), saved)
  assert.equal(saveProgress(saved), false)
  assert.equal(data.get(main), 'damaged')
  reject = ''
  assert.deepEqual(loadProgress(), saved)
  assert.equal(saveProgress(saved), true)
  assert.equal(data.get(unreadable), 'damaged')
  const erased = eraseProgress()
  assert.deepEqual(erased, newProgress())
  assert.equal(saveProgress(erased), true)
  assert.deepEqual(loadProgress(), newProgress())
  assert.deepEqual([...data], [['other-app', 'unrelated']])
})

test('save, reset and import support local recovery, even after a corrupt main write', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })

  const data = new Map<string, string>()
  const store = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, json: string) => {
      data.set(key, json)
    },
    removeItem: (key: string) => data.delete(key),
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
  assert.deepEqual(loadProgress(), newProgress())
  assert.equal(hasBackup(), false)
  assert.throws(() => restoreProgress())
  const p = removeFromReview(sample(), '木')
  assert.equal(saveProgress(p), true)
  assert.deepEqual(loadProgress(), p)
  const main = [...data.keys()][0]!
  const reset = resetProgress(p)
  assert.deepEqual(reset, newProgress())
  assert.equal(saveProgress(reset), true)
  assert.equal(hasBackup(), true)
  assert.throws(() => importProgress('invalid', reset))
  assert.deepEqual(restoreProgress(), p)
  data.set(main, exportProgress(p)) // a different tab made progress
  assert.equal(saveProgress(reset), false)
  assert.deepEqual(loadProgress(), p)
  data.set(main, 'damaged')
  assert.deepEqual(loadProgress(), p)
  const next = importProgress(exportProgress(p), reset)
  assert.deepEqual(next, p)
  assert.deepEqual(restoreProgress(), reset)

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('disabled')
    },
  })
  assert.equal(saveProgress(p), false)
  assert.equal(hasBackup(), false)
  assert.deepEqual(loadProgress(), newProgress())
  assert.throws(() => resetProgress(p))
})

test('new practice skips rated recognition, while the lesson path only skips completed characters', () => {
  let p = newProgress()
  assert.deepEqual(nextCharacters(p, 6), [...'木火山水日月'])
  p = rate(p, '火', 'recognition', 'good', start)
  p = rate(p, '木', 'tone', 'good', start)
  p = rate(p, '日', 'recognition', 'good', start)
  p = rate(p, '明天', 'vocabulary', 'good', start)
  assert.deepEqual(nextCharacters(p, 6), [...'木火山水日月'])
  assert.deepEqual(nextUnpracticed(p, 6), [...'木山水月人口'])
  p = rate(p, '木', 'recognition', 'again', start)
  assert.deepEqual(nextCharacters(p), ['木'])
  assert.deepEqual(nextUnpracticed(p), ['山'])
  p = viewLesson(p, '山', start)
  assert.deepEqual(nextCharacters(p, 3), [...'木火山'])
  assert.deepEqual(nextUnpracticed(p), ['水'])
  assert.deepEqual(
    due(p, start + 600_000).map((c) => c.id),
    ['木'],
  )
})

test('the path continues into the dictionary and skips lessons completed out of order', () => {
  let p = newProgress()
  for (const id of introductoryIds) p = completeCharacter(p, id, start)
  p = completeCharacter(p, '了', start)
  const next = nextCharacters(importProgress(exportProgress(p)), 3500)
  assert.equal(next.length, 3500 - introductoryIds.length - 1)
  assert.equal(new Set(next).size, next.length)
  assert.deepEqual(next.slice(0, 3), [...'的在这'])
})

test('review selections survive exports and older v1 backups retain all scheduled characters', () => {
  let p = enqueue(newProgress(), '电', 'recognition', start)
  p = rate(p, '月', 'tone', 'again', start)
  const old = JSON.parse(exportProgress(p))
  delete old.removedCharacters
  assert.deepEqual(importProgress(JSON.stringify(old)), p)
  const removed = removeFromReview(removeFromReview(p, '电'), '月')
  const loaded = importProgress(exportProgress(removed))
  assert.deepEqual(loaded, removed)
  assert.deepEqual(due(loaded, start + day), [])
  assert.equal(isInReview(loaded, '电'), false)
  const restored = enqueue(loaded, '电')
  assert.equal(isInReview(restored, '电'), true)
  assert.deepEqual(
    due(restored, start).map((c) => c.id),
    ['电'],
  )
  assert.deepEqual(importProgress(exportProgress(restored)), restored)
})

test('only distinct scheduled character IDs can be excluded from reviews', () => {
  let p = enqueue(newProgress(), '电')
  p = encounter(p, '山')
  p = rate(p, '水', 'vocabulary', 'good', start)
  for (const removedCharacters of [
    null,
    3,
    {},
    '电',
    [null],
    ['電'],
    ['电', '电'],
    ['山'],
    ['水'],
    ['未知'],
    ['__proto__'],
  ]) {
    assert.throws(() => importProgress(JSON.stringify({ ...p, removedCharacters })))
  }
})
