import assert from 'node:assert/strict'
import test from 'node:test'
import { characters } from '../src/data'
import { lessonTasks, lines, matches, mix, search, traditional, han } from '../src/graph'
import { labels, translator, type Message } from '../src/messages'
import { skills, ratings } from '../src/engine'

test('each generated lesson task has a stable id, skill and bilingual label', () => {
  for (const c of characters) {
    const tasks = lessonTasks(c)
    assert.equal(new Set(tasks.map((t) => t.key)).size, 5)
    assert.deepEqual(tasks, lessonTasks(c))
    assert.equal(tasks[3].id, c.words[0])
    assert.equal(tasks[4].id, c.examples[0])
  }
  for (const key of [...Object.keys(labels), ...Object.keys(skills), ...ratings]) {
    for (const lang of ['en', 'es'] as const) assert.ok(translator(lang)(key as Message)?.trim())
  }
})
test('Chinese forms, pinyin, tone filters, bilingual glosses and radicals', () => {
  for (const q of ['树木', '请', '你好']) assert.ok(traditional(q))
  assert.equal(traditional('请喝茶。'), '請喝茶。')
  assert.equal(traditional('这是木头。'), '這是木頭。')
  for (const q of ['tree', 'árbol', 'arbol', 'mu4', '木', 'mù']) assert.ok(search(han.木, q, '4', '4'))
  assert.equal(search(han.木, '', '3'), false)
  for (const q of ['請', 'qǐng', '讠', 'qing3']) assert.ok(search(han.请, q, '3', '10', '青'))
  assert.ok(search(han.大, 'dai4'))
  assert.equal(han.constructor, undefined)
})
test('sentence tiles preserve repeats and accept alternative time positions', () => {
  const repeated = lines['date-question']
  const tiles = mix(repeated.words)
  assert.deepEqual([...tiles].sort(), repeated.words.slice().sort())
  assert.equal(matches(repeated, tiles), false)
  assert.ok(matches(lines['today-tea'], ['今天', '我', '想', '喝', '茶']))
  assert.ok(!matches(lines.water, ['喝', '我', '水']))
})
