import assert from 'node:assert/strict'
import { test } from 'node:test'
import { studyOrder } from '../data/commonIds'
import {
  cardKey,
  completeCharacter,
  day,
  due,
  encounter,
  enqueue,
  exportProgress,
  getCard,
  importProgress,
  initialCard,
  isInReview,
  newProgress,
  nextCharacters,
  nextUnpracticed,
  rate,
  readingProgress,
  removeFromReview,
  today,
  viewLesson,
} from './index'

const start = new Date(2026, 0, 19, 16).getTime()

test('opening a lesson leaves it pending without scheduling recognition', () => {
  const [first, second] = studyOrder
  const fresh = newProgress()
  const viewed = viewLesson(fresh, first, start)
  assert.deepEqual(fresh.viewedCharacters, [])
  assert.deepEqual(viewed.viewedCharacters, [first])
  assert.deepEqual(getCard(viewed, first), initialCard(first, 'recognition', start))
  assert.deepEqual(viewed.completedCharacters, [])
  assert.deepEqual(nextCharacters(viewed), [first])
  assert.deepEqual(nextUnpracticed(viewed), [second])
  assert.equal(isInReview(viewed, first), false)
  assert.deepEqual(today(viewed, start), { characters: 0, reviews: 0, seconds: 0 })
  assert.equal(viewLesson(viewed, first, start + day), viewed)
  assert.equal(viewLesson(viewed, 'unknown'), viewed)
  assert.deepEqual(importProgress(exportProgress(viewed)), viewed)
})

test('Done records a view and preserves the existing review due date', () => {
  const [first, second] = studyOrder
  const queued = enqueue(newProgress(), first, 'recognition', start)
  assert.deepEqual(nextCharacters(queued), [first])
  const done = completeCharacter(queued, first, start + day)
  assert.deepEqual(queued.viewedCharacters, [])
  assert.deepEqual(done.viewedCharacters, [first])
  assert.deepEqual(done.completedCharacters, [first])
  assert.deepEqual(nextCharacters(done), [second])
  assert.deepEqual(due(done, start), [getCard(queued, first)])
  assert.deepEqual(today(done, start + day), { characters: 0, reviews: 0, seconds: 0 })
  assert.equal(readingProgress(done).learned, 1)
  assert.equal(getCard(done, first)?.count, 0)
  assert.equal(completeCharacter(done, first), done)
  assert.equal(completeCharacter(done, 'unknown'), done)
})

test('a completed character stays off the path after removal and Done restores its reviews', () => {
  const done = completeCharacter(newProgress(), '电', start)
  assert.equal(getCard(done, '电')?.due, start)
  const removed = removeFromReview(done, '电')
  const restored = importProgress(exportProgress(removed))
  assert.deepEqual(restored, removed)
  assert.equal(isInReview(restored, '电'), false)
  assert.equal(nextCharacters(restored, studyOrder.length).includes('电'), false)
  assert.deepEqual(completeCharacter(restored, '电', start + day), done)
})

test('Done preserves existing ratings, skill schedules and intervals', () => {
  let rated = rate(newProgress(), '木', 'recognition', 'good', start)
  rated = rate(rated, '木', 'recognition', 'good', start + day)
  rated = rate(rated, '木', 'tone', 'again', start + day)
  const removed = removeFromReview(rated, '木')
  const viewed = viewLesson(removed, '木', start + 2 * day)
  assert.deepEqual(viewed, { ...removed, viewedCharacters: ['木'] })
  assert.equal(isInReview(viewed, '木'), false)
  const done = completeCharacter(viewed, '木', start + 2 * day)
  assert.deepEqual(done, { ...rated, viewedCharacters: ['木'], completedCharacters: ['木'] })
  assert.deepEqual(importProgress(exportProgress(done)), done)
})

test('profiles with only views keep lessons pending even when scheduled for review', () => {
  const [first] = studyOrder
  const p = enqueue(viewLesson(newProgress(), first, start), first, 'recognition', start + day)
  const old = JSON.parse(exportProgress(p))
  delete old.completedCharacters
  const loaded = importProgress(JSON.stringify(old))
  assert.deepEqual(loaded, p)
  assert.deepEqual(nextCharacters(loaded), [first])
})

test('older profiles recover lesson views but advance only past explicit Done entries', () => {
  let p = encounter(newProgress(), '木', 'recognition', start)
  p = encounter(p, '水', 'recognition', start)
  p = enqueue(p, '水', 'recognition', start + 1)
  p = enqueue(p, '月', 'recognition', start)
  p = rate(p, '山', 'recognition', 'again', start)
  p = rate(p, '火', 'recognition', 'good', start)
  p = encounter(p, '我', 'tone', start)
  p = removeFromReview(p, '火')
  p.time['2026-01-19'] = 30
  const legacy = JSON.parse(exportProgress(p))
  delete legacy.viewedCharacters
  delete legacy.completedCharacters
  assert.deepEqual(importProgress(JSON.stringify(legacy)), { ...p, viewedCharacters: ['木', '水'] })
  legacy.completedCharacters = ['火', '水']
  const loaded = importProgress(JSON.stringify(legacy))
  assert.deepEqual(loaded, {
    ...p,
    viewedCharacters: ['火', '水', '木'],
    completedCharacters: ['火', '水'],
  })
  assert.deepEqual(nextCharacters(loaded, 3), [...'木山日'])
  assert.deepEqual(importProgress(exportProgress(loaded)), loaded)
  assert.deepEqual(importProgress(exportProgress(p)), p)
})

test('viewed IDs need recognition cards and Done entries also need a schedule', () => {
  let p = enqueue(newProgress(), '电')
  p = encounter(p, '山')
  p = enqueue(p, '木', 'tone')
  p = enqueue(p, '水', 'vocabulary')
  const legacy = JSON.parse(exportProgress(p))
  delete legacy.viewedCharacters
  for (const bad of [
    null,
    {},
    '电',
    [null],
    ['电', '电'],
    ['電'],
    ['日'],
    ['木'],
    ['水'],
    ['__proto__'],
  ]) {
    assert.throws(() => importProgress(JSON.stringify({ ...p, viewedCharacters: bad })))
    assert.throws(() => importProgress(JSON.stringify({ ...legacy, completedCharacters: bad })))
  }
  const viewed = viewLesson(viewLesson(p, '山'), '电')
  for (const bad of [null, ['电', '电'], ['山']]) {
    assert.throws(() => importProgress(JSON.stringify({ ...viewed, completedCharacters: bad })))
  }
  assert.throws(() => importProgress(JSON.stringify({ ...legacy, completedCharacters: ['山'] })))
  assert.throws(() => importProgress(JSON.stringify({ ...p, completedCharacters: ['电'] })))
  assert.throws(() => importProgress(JSON.stringify({ ...legacy, unknown: true })))
})

test('continuing after a character follows the path and wraps once without duplicates', () => {
  const [first, second, third] = studyOrder
  const last = studyOrder.at(-1)!
  let p = completeCharacter(newProgress(), first)
  p = viewLesson(p, third, start)
  assert.deepEqual(nextCharacters(p, 1, last), [second])
  assert.deepEqual(nextCharacters(p, 2, studyOrder.at(-2)), [last, second])
  assert.deepEqual(nextCharacters(p, 0, second), [])
  const all = nextCharacters(p, studyOrder.length + 1, second)
  assert.deepEqual(all, [...studyOrder.slice(2), second])
})

test('even a fully viewed path waits for Done on the last lesson after import', () => {
  const p = newProgress()
  for (const id of studyOrder) {
    p.viewedCharacters.push(id)
    p.cards[cardKey(id, 'recognition')] = { ...initialCard(id, 'recognition', start), due: start }
  }
  p.completedCharacters = studyOrder.slice(0, -1)
  const pending = importProgress(exportProgress(p))
  const last = studyOrder.at(-1)!
  assert.deepEqual(nextCharacters(pending), [last])
  assert.deepEqual(nextUnpracticed(pending), [])
  const full = importProgress(exportProgress(completeCharacter(pending, last)))
  assert.deepEqual(nextCharacters(full), [])
  assert.deepEqual(nextCharacters(full, 5, studyOrder.at(-1)), [])
  assert.deepEqual(nextUnpracticed(full), [])
})
