import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cardKey,
  day,
  enqueue,
  exportProgress,
  getCard,
  importProgress,
  initialCard,
  newProgress,
  rate,
  readingProgress,
  schedule,
  stage,
  today,
  viewLesson,
} from '../src/engine'
import { commonIds } from '../src/data/commonIds'

test('the reading goal counts distinct lessons across language and script changes', () => {
  const now = new Date(2026, 0, 1, 12).getTime()
  let p = enqueue(newProgress(), '山')
  p = rate(p, '木', 'pronunciation', 'good', now)
  p = rate(p, '水', 'vocabulary', 'good', now)
  p = rate(p, '电', 'recognition', 'good', now)
  p = rate(p, '电', 'recognition', 'good', now + 1)
  assert.equal(today(p, now).characters, 2)
  assert.deepEqual(readingProgress(p), { learned: 0, goal: 3500 })
  p = viewLesson(p, '电', now + 2)
  assert.deepEqual(readingProgress(p), { learned: 1, goal: 3500 })
  p.settings.lang = 'es'
  p.settings.script = 'traditional'
  assert.equal(viewLesson(p, '电', now + 3), p)
  assert.equal(viewLesson(p, '電', now + 4), p)
  p.settings.readingGoal = 1
  p = viewLesson(p, '请', now + 5)
  assert.deepEqual(readingProgress(p), { learned: 2, goal: 1 })
  assert.deepEqual(importProgress(exportProgress(p)), p)
})

test('elapsed time and a failed review never take back a lesson view', () => {
  const first = new Date(2026, 0, 1, 12).getTime()
  let p = viewLesson(newProgress(), '电', first)
  for (const d of [0, 1, 7, 22]) p = rate(p, '电', 'recognition', 'good', first + day * d)
  assert.equal(stage(getCard(p, '电'), first + 22 * day), 'mastered')
  assert.equal(stage(getCard(p, '电'), first + 150 * day), 'practiced')
  p = rate(p, '电', 'recognition', 'again', first + 150 * day)
  assert.deepEqual(readingProgress(p), { learned: 1, goal: 3500 })
})

test('old profiles gain the reading goal, and imports restrict new IDs to supported skills', () => {
  const p = rate(newProgress(), '木', 'recognition', 'good', 1)
  const old = JSON.parse(exportProgress(p))
  delete old.settings.readingGoal
  delete old.removedCharacters
  delete old.viewedCharacters
  old.settings.goal = 5
  old.settings.minutes = 0
  assert.deepEqual(importProgress(JSON.stringify(old)), p)
  for (const readingGoal of [0, 0.5, 3501, '3500', null]) {
    assert.throws(() =>
      importProgress(JSON.stringify({ ...p, settings: { ...p.settings, readingGoal } })),
    )
  }
  assert.throws(() => importProgress(exportProgress(enqueue(p, '电', 'speaking'))))
  assert.throws(() => importProgress(exportProgress(enqueue(p, '電', 'recognition'))))
  assert.throws(() => importProgress(exportProgress(enqueue(p, '龘', 'recognition'))))
})

test('a full list can reach the goal and round-trip with two spaced reviews per ID', () => {
  const p = newProgress()
  for (const id of commonIds) {
    p.viewedCharacters.push(id)
    let c = initialCard(id, 'recognition', 0)
    for (const at of [0, day]) {
      c = schedule(c, 'good', at)
      p.history.push({ id, skill: 'recognition', rating: 'good', at })
    }
    p.cards[cardKey(id, 'recognition')] = c
  }
  const loaded = importProgress(exportProgress(p))
  assert.deepEqual(readingProgress(loaded), { learned: 3500, goal: 3500 })
})
