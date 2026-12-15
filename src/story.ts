import { commonById } from './data/common'
import { commonIds, studyOrder } from './data/commonIds'
import type { Settings } from './engine'
import { compactTraditional } from './graph'

export const storyRange = { min: 50, max: 1000, step: 10 }
export const storyTopics = [
  { id: 'fiction', code: 'f', en: 'Fiction', es: 'Ficción' },
  { id: 'daily', code: 'd', en: 'Everyday life', es: 'Vida cotidiana' },
  { id: 'news', code: 'n', en: 'Today’s news', es: 'Noticias de hoy' },
] as const
type Topic = (typeof storyTopics)[number]['id']
export const defaultTopic: Topic = 'fiction'
export type Story = Pick<Settings, 'lang' | 'script'> & { ids: string[]; length: number; topic: Topic }

// All versions use the same 3,500 IDs in code point order, independent of lesson order.
const alphabet = [...studyOrder].sort()
const total = alphabet.length
const digits = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const bitmapSize = Math.ceil(total / 6)
const useIndices = (count: number) => 2 * Math.min(count, total - count) < bitmapSize

function encodeSelection(ids: string[]) {
  const selected = new Set(ids.filter((id) => commonIds.has(id)))
  const count = selected.size
  if (count === total) return 'all'

  // Two URL-safe digits hold one 12-bit index. Store whichever side is smaller.
  if (useIndices(count)) {
    const include = count <= total / 2
    let pairs = ''
    alphabet.forEach((id, i) => {
      if (selected.has(id) === include) pairs += digits[i >> 6] + digits[i & 63]
    })
    return count + '.' + pairs
  }

  const bits = new Uint8Array(bitmapSize)
  alphabet.forEach((id, i) => {
    if (selected.has(id)) bits[Math.floor(i / 6)] |= 1 << (i % 6)
  })
  return count + '.' + Array.from(bits, (n) => digits[n]).join('')
}

function decodeSelection(size: string, data?: string) {
  if (size === 'all' && data === undefined) return [...alphabet]
  const count = Number(size)
  if (
    !Number.isInteger(count) ||
    count <= 0 ||
    count >= total ||
    String(count) !== size ||
    !data ||
    /[^A-Za-z0-9_-]/.test(data)
  )
    return null

  const values = Array.from(data, (c) => digits.indexOf(c))
  if (useIndices(count)) {
    if (values.length !== 2 * Math.min(count, total - count)) return null
    const indices = new Set<number>()
    let last = -1
    for (let i = 0; i < values.length; i += 2) {
      const index = (values[i] << 6) | values[i + 1]
      if (index <= last || index >= total) return null
      indices.add(index)
      last = index
    }
    const include = count <= total / 2
    return alphabet.filter((_, i) => indices.has(i) === include)
  }

  if (values.length !== bitmapSize || (total % 6 && values[bitmapSize - 1] >> (total % 6))) return null
  const ids = alphabet.filter((_, i) => values[Math.floor(i / 6)] & (1 << (i % 6)))
  return ids.length === count ? ids : null
}

export function storyHash({ ids, lang, script, length, topic }: Story) {
  const { code } = storyTopics.find((item) => item.id === topic)!
  return [
    '#story=3',
    lang,
    script === 'simplified' ? 's' : 't',
    length,
    code,
    encodeSelection(ids),
  ].join('.')
}

export function parseStory(hash: string): Story | null {
  const legacySize = Math.ceil(total / 4)
  if (hash.length > legacySize + 40) return null
  const [version, lang, form, size, ...fields] = hash.split('.')
  const length = Number(size)
  if ((lang !== 'en' && lang !== 'es') || String(length) !== size) return null
  if (version === '#story=1') {
    const [selection] = fields
    if (
      (form !== 'simplified' && form !== 'traditional') ||
      ![50, 120, 250].includes(length) ||
      fields.length !== 1 ||
      selection?.length !== legacySize ||
      /[^0-9a-f]/.test(selection)
    )
      return null
    const ids = alphabet.filter((_, i) => parseInt(selection[i >> 2], 16) & (1 << (i % 4)))
    return ids.length ? { lang, script: form, length, ids, topic: defaultTopic } : null
  }

  // Older links have no topic. Never accept free-form instructions from a fragment.
  let topic = defaultTopic
  if (version === '#story=3') {
    const code = fields.shift()
    const choice = storyTopics.find((item) => item.code === code)
    if (!choice) return null
    topic = choice.id
  } else if (version !== '#story=2') return null

  const { min, max, step } = storyRange
  if (
    !fields.length ||
    fields.length > 2 ||
    (form !== 's' && form !== 't') ||
    !Number.isInteger(length) ||
    length < min ||
    length > max ||
    (length - min) % step
  )
    return null
  const ids = decodeSelection(fields[0], fields[1])
  return ids ? { lang, script: form === 's' ? 'simplified' : 'traditional', length, topic, ids } : null
}

const instructions = {
  fiction: {
    en: [
      'Write an original short story.',
      'Give the main character a small challenge and the story a clear ending.',
    ],
    es: [
      'Escribe una historia de ficción.',
      'Plantea un pequeño reto al protagonista y dale a la historia un desenlace claro.',
    ],
  },
  daily: {
    en: [
      'Write a natural dialogue between two people.',
      'Choose an everyday situation such as ordering food or asking for directions.',
    ],
    es: [
      'Escribe un diálogo natural entre dos personas.',
      'Elige una situación cotidiana como pedir comida o preguntar cómo llegar a un lugar.',
    ],
  },
  news: {
    en: [
      'Summarize a news article published today.',
      'Verify the facts and publication date first. If you cannot, ask me for the article and wait. Keep my hanzi list out of searches. End with the publication date and a link to the source.',
    ],
    es: [
      'Resume una noticia publicada hoy.',
      'Verifica primero los hechos y la fecha de publicación. Si no puedes verificarlos, pídeme el artículo y espera. Excluye mi lista de hanzi de las búsquedas. Al final, cita la fecha de publicación y el enlace a la fuente.',
    ],
  },
} as const

export function storyPrompt({ ids, lang, script, length, topic }: Story) {
  const selected = new Set(ids)
  const characters = studyOrder
    .filter((id) => selected.has(id))
    .map((id) => {
      if (script === 'simplified') return id
      const form = compactTraditional(id, commonById.get(id)!.variants)
      // Keep 着 and 借 distinct from the separate entries 著 and 藉.
      return commonIds.has(form) ? id : form
    })
    .join('')
  if (!characters) return ''
  const forms =
    script === 'traditional'
      ? lang === 'es'
        ? 'Usa la forma tradicional que corresponda al contexto aunque la lista incluya formas simplificadas.'
        : 'Choose traditional forms according to context even when the list includes simplified forms.'
      : ''
  const [task, guidance] = instructions[topic][lang]
  const sentences =
    lang === 'es'
      ? [
          `${task} Usa mandarín sencillo y unos ${length} caracteres ${script === 'traditional' ? 'tradicionales' : 'simplificados'}.`,
          guidance,
          `Mis hanzi\n${characters}`,
          'Forma palabras con tantos caracteres de mi lista como resulte natural. Añade solo los caracteres nuevos imprescindibles.',
          'Primero muestra el texto en chino. Después, incluye el pinyin con tonos, una traducción al español y una breve explicación de las palabras nuevas.',
        ]
      : [
          `${task} Use simple Mandarin and write about ${length} ${script} Chinese characters.`,
          guidance,
          `My hanzi\n${characters}`,
          'Build words from as many characters in my list as fit naturally. Add only essential new characters.',
          'Show the Chinese text first. Then give pinyin with tone marks, an English translation and a brief explanation of new words.',
        ]
  if (forms) sentences.push(forms)
  return sentences.join('\n\n')
}

// Web prefill is best effort. Gemini and long prompts use a clean URL and the clipboard.
export function assistantLinks(prompt: string) {
  if (!prompt) return []
  const chatGPT = 'https://chatgpt.com/'
  const claude = 'https://claude.ai/new'
  const limit = 2000
  const query = prompt.length <= limit ? '?q=' + encodeURIComponent(prompt) : ''
  const prefill = !!query && Math.max(chatGPT.length, claude.length) + query.length <= limit
  return [
    { name: 'ChatGPT', url: prefill ? chatGPT + query : chatGPT, prefill },
    { name: 'Claude', url: prefill ? claude + query : claude, prefill },
    { name: 'Gemini', url: 'https://gemini.google.com/app', prefill: false },
  ]
}
