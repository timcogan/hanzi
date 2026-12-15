import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  activeCards,
  addSeconds,
  day,
  due,
  encounter,
  enqueue,
  getCard,
  isInReview,
  localDay,
  newProgress,
  rate,
  readingProgress,
  removeFromReview,
  restoreToReview,
  retention,
  reviewCards,
  stage,
  today,
} from './model'

const start = new Date(2026, 0, 19, 16).getTime()

test('looking at a character does not count as practice or create a due review', () => {
  const empty = newProgress()
  const p = encounter(empty, '木', 'recognition', start)
  assert.equal(stage(getCard(empty, '木')), 'new')
  assert.equal(stage(getCard(p, '木')), 'encountered')
  assert.equal(today(p, start).characters, 0)
  assert.deepEqual(due(p, start), [])
  const queued = enqueue(p, '木', 'recognition', start)
  assert.deepEqual(due(queued, start), [getCard(queued, '木')])
  assert.equal(enqueue(queued, '木', 'recognition', start + 1), queued)
})

test('recognition cannot teach the whole word or overwrite a pronunciation lapse', () => {
  let p = rate(newProgress(), '水', 'recognition', 'good', start)
  p = rate(p, '水', 'pronunciation', 'again', start)
  p = rate(p, '水', 'vocabulary', 'good', start)
  assert.equal(getCard(p, '水')?.interval, 1)
  assert.equal(getCard(p, '水', 'vocabulary')?.interval, 1)
  assert.equal(getCard(p, '水', 'pronunciation')?.streak, 0)
  assert.equal(getCard(p, '水', 'recall'), undefined)
  assert.deepEqual(due(p, start + 599_999), [])
  assert.deepEqual(
    due(p, start + 600_000).map((card) => card.skill),
    ['pronunciation'],
  )
  assert.deepEqual(
    due(p, start + day).map((card) => card.skill),
    ['pronunciation', 'recognition', 'vocabulary'],
  )
  assert.deepEqual(today(p, start), { characters: 1, reviews: 3, seconds: 0 })
})

test('spaced successful retrievals build intervals and a lapse resets the streak', () => {
  let p = newProgress()
  for (const [offset, interval, level] of [
    [0, 1, 'practiced'],
    [1, 6, 'retained'],
    [7, 15, 'retained'],
    [22, 38, 'mastered'],
  ] as const) {
    const at = start + offset * day
    p = rate(p, '山', 'recognition', 'good', at)
    const card = getCard(p, '山')!
    assert.equal(card.interval, interval)
    assert.equal(card.due, at + interval * day)
    assert.equal(stage(card, at), level)
    assert.equal(retention(card, at), 1)
    assert.equal(retention(card, card.due!), 0.9)
  }
  assert.equal(stage(getCard(p, '山'), start + 365 * day), 'practiced')
  const missed = start + 60 * day
  p = rate(p, '山', 'recognition', 'again', missed)
  assert.equal(stage(getCard(p, '山'), missed), 'practiced')
  assert.equal(getCard(p, '山')?.due, missed + 600_000)
  p = rate(p, '山', 'recognition', 'hard', missed + 600_000)
  assert.equal(getCard(p, '山')?.interval, 1)
  assert.equal(getCard(p, '山')?.ease, 2.04)
})

test('extra successful practice is unlimited but cannot simulate spacing', () => {
  let p = newProgress()
  for (let i = 0; i < 100; i++) p = rate(p, '火', 'recognition', 'easy', start + i)
  const card = getCard(p, '火')!
  assert.equal(card.count, 100)
  assert.equal(card.streak, 1)
  assert.equal(card.ease, 2.6)
  assert.equal(card.due, start + day)
  assert.equal(stage(card, start + 100), 'practiced')
  for (let i = 100; i < 110; i++) p = rate(p, '火', 'recognition', 'again', start + i)
  assert.equal(getCard(p, '火')?.ease, 1.3)
})

test('daily statistics use local midnight and count each new character exactly once', () => {
  const midnight = new Date(2026, 0, 20).getTime()
  let p = newProgress()
  for (const id of '木山水火日月') p = rate(p, id, 'recognition', 'good', midnight - 1)
  p = rate(p, '火', 'tone', 'good', midnight)
  p = addSeconds(p, 60, midnight - 1)
  p = addSeconds(p, 5, midnight)
  p = addSeconds(p, -1, midnight)
  assert.equal(localDay(midnight), '2026-01-20')
  assert.deepEqual(today(p, midnight - 1), { characters: 6, reviews: 6, seconds: 60 })
  assert.deepEqual(today(p, midnight), { characters: 0, reviews: 1, seconds: 5 })
})

test('character removal suspends every scheduled character skill and preserves same-glyph words', () => {
  let p = rate(newProgress(), '水', 'vocabulary', 'good', start)
  assert.equal(isInReview(p, '水'), false)
  assert.equal(removeFromReview(p, '水'), p)
  p = rate(p, '水', 'recognition', 'good', start)
  p = rate(p, '水', 'tone', 'again', start)
  p = rate(p, '水', 'recognition', 'good', start + day)
  p = encounter(p, '木', 'recognition', start + day)
  assert.equal(isInReview(p, '水'), true)
  assert.equal(isInReview(p, '木'), false)
  const removed = removeFromReview(p, '水')
  assert.equal(isInReview(removed, '水'), false)
  assert.equal(removeFromReview(removed, '水'), removed)
  assert.deepEqual(activeCards(removed), activeCards(p))
  assert.deepEqual(removed.history, p.history)
  assert.deepEqual(today(removed, start + day), today(p, start + day))
  assert.equal(readingProgress(removed).learned, 0)
  assert.deepEqual(reviewCards(removed), [getCard(p, '水', 'vocabulary')])
  assert.deepEqual(due(removed, start + 7 * day), reviewCards(removed))
  const restored = enqueue(removed, '水', 'recognition', start + 2 * day)
  assert.deepEqual(restored, p)
  assert.deepEqual(due(restored, start + 2 * day), due(p, start + 2 * day))
})

test('manual re-enrollment after optional practice preserves all rated skills', () => {
  const p = rate(newProgress(), '我', 'tone', 'good', start)
  assert.equal(isInReview(p, '我'), true)
  let removed = removeFromReview(p, '我')
  removed = rate(removed, '我', 'pronunciation', 'good', start + day)
  assert.equal(isInReview(removed, '我'), false)
  assert.deepEqual(reviewCards(removed), [])
  removed = enqueue(removed, '我', 'vocabulary', start)
  assert.equal(isInReview(removed, '我'), false)
  const restored = enqueue(removed, '我', 'recognition', start + day)
  assert.equal(isInReview(restored, '我'), true)
  assert.equal(getCard(restored, '我')?.due, start + day)
  assert.deepEqual(getCard(restored, '我', 'tone'), getCard(p, '我', 'tone'))
  assert.equal(reviewCards(restored).length, 4)
})

test('undo restores just the removed character without inventing a recognition task', () => {
  const p = rate(newProgress(), '我', 'tone', 'easy', start)
  const oneRemoved = removeFromReview(enqueue(p, '你'), '你')
  const bothRemoved = removeFromReview(oneRemoved, '我')
  assert.deepEqual(reviewCards(bothRemoved), [])
  const restored = restoreToReview(bothRemoved, '我')
  assert.deepEqual(restored, oneRemoved)
  assert.equal(restoreToReview(restored, '我'), restored)
  assert.equal(restoreToReview(restored, '水'), restored)
  assert.deepEqual(reviewCards(restored), [getCard(p, '我', 'tone')])
})
