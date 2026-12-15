import { characters } from './characters'
import ids from './common-ids.json' with { type: 'json' }

// Match component forms to the standalone characters on the study path.
const componentForms = new Map(Object.entries({ 亻: '人', 氵: '水', 忄: '心', 讠: '言' }))
export const componentBase = (id: string) => componentForms.get(id) ?? id

// Introduce these useful dictionary cards immediately before their first use.
// Other parts (such as 曷 in 喝) can be studied within the character itself.
const foundations = new Set('女子马一心言目')
const starter = new Set<string>()
for (const c of characters) {
  for (const part of c.parts) {
    const base = componentBase(part.id)
    if (foundations.has(base)) starter.add(base)
  }
  starter.add(c.id)
}
export const introductoryIds = [...starter]

// Follow the introduction with the frequency index, keeping each stable ID once.
export const commonIds = new Set([...introductoryIds, ...ids])
export const studyOrder = [...commonIds]
const positions = new Map(studyOrder.map((id, i) => [id, i + 1]))
export const positionOf = (id: string) => positions.get(id)!
