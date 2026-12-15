import { characters, words, components, support, sentences, grammar } from './data'
import type { Character, Sentence } from './data/types'
import { positionOf } from './data/commonIds'
import { dictionaryLabels } from './data/dictionaryLabels'
import { skills, type Skill } from './engine'

function index<T extends { id: string }>(items: T[]) {
  return Object.assign(
    Object.create(null),
    Object.fromEntries(items.map((item) => [item.id, item])),
  ) as Record<string, T>
}
export const han = index(characters)
export const vocab = index(words)
export const parts = index(components)
// Component links need compact glosses and variants without loading all 3,500 rows.
export const extra = index([...support, ...dictionaryLabels])
export const lines = index(sentences)
export const rules = index(grammar)

export const textOf = (s: Sentence) => s.words.join('') + s.punctuation
// A standalone character may be ambiguous. Prefer a course sense or one unambiguous variant.
export function compactTraditional(id: string, variants: string[]) {
  return han[id]?.traditional ?? extra[id]?.traditional ?? (variants.length === 1 ? variants[0] : id)
}

export function traditional(text: string) {
  return (
    vocab[text]?.traditional ??
    Array.from(text, (c) => han[c]?.traditional ?? extra[c]?.traditional ?? c).join('')
  )
}
// Each sheet follows the illustration order in docs/ILLUSTRATIONS.md, independent of study order.
const artSheets = {
  nature: '木山水火日月',
  lesson: '我你好是不有吗人想喝茶请大小今天明口林青情清晴睛',
  dictionary: '一上说里子时出下看学家道头开心走高三二手草树力眼',
  component: '女马目言',
}
const artByCharacter = new Map<string, string>()
for (const [sheet, ids] of Object.entries(artSheets)) {
  Array.from(ids).forEach((id, i) => artByCharacter.set(id, `/art/${sheet}-${i}.webp`))
}
export function art(id: string) {
  return artByCharacter.get(id)
}
export const url = (route: string, id: string) => '/' + route + '?id=' + encodeURIComponent(id)
export const pathPageSize = 30
export const pathPage = (id: string) => Math.ceil(positionOf(id) / pathPageSize)
export const pathUrl = (id: string) => '/?page=' + pathPage(id) + '#path'
export const lessonUrl = (id: string) => url('learn', id)
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ü/g, 'v')
    .normalize('NFD')
    .replace(/u\u0308/g, 'v')
    .replace(/\p{M}|\s/gu, '')
export function search(c: Character, query: string, tone = '', strokes = '', role = '') {
  const normalized = norm(query)
  const match = c.readings.some(
    (r) =>
      (!tone || r.tone === Number(tone)) &&
      [
        c.id,
        c.traditional,
        c.radical,
        ...c.parts.map((p) => p.id),
        ...c.parts.flatMap((p) => Object.values(parts[p.id].meaning)),
        r.pinyin,
        norm(r.pinyin) + r.tone,
        ...Object.values(r.meaning),
      ].some((v) => norm(v).includes(normalized)),
  )
  return (
    match && (!strokes || c.strokes === Number(strokes)) && (!role || c.parts.some((p) => p.id === role))
  )
}

export function exercise(id: string, skill: Skill) {
  return { id, skill, key: 'exercise:' + skill + ':' + id, entity: skills[skill] }
}
export type Task = ReturnType<typeof exercise>

export function lessonTasks(c: Character) {
  return [
    exercise(c.id, 'recognition'),
    exercise(c.id, 'pronunciation'),
    exercise(c.id, 'tone'),
    exercise(c.words[0], 'vocabulary'),
    exercise(c.examples[0], 'construction'),
  ]
}

export function matches(line: Sentence, attempt: string[]) {
  const target = line.words.join(' ')
  const text = attempt.join(' ')
  return (
    text === target || (target.startsWith('我 今天 ') && text === target.replace('我 今天 ', '今天 我 '))
  )
}

export function mix(tokens: string[]) {
  const result = tokens.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  if (result.join(' ') === tokens.join(' ')) result.push(result.shift()!)
  return result
}
