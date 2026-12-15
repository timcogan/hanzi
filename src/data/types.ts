export type Lang = 'en' | 'es'
export type Localized = Record<Lang, string>
export type Tone = 1 | 2 | 3 | 4 | 5

export interface Reading {
  id: string
  character: string
  pinyin: string
  tone: Tone
  meaning: Localized
}

export interface Part {
  id: string
  role: 'semantic' | 'phonetic' | 'graphic'
}

export interface Character {
  id: string
  traditional: string
  strokes: number
  radical: string
  readings: Reading[]
  mnemonic: Localized
  origin?: Localized
  parts: Part[]
  words: string[]
  examples: string[]
}

export interface Component {
  id: string
  meaning: Localized
}

export interface Support {
  id: string
  traditional: string
  pinyin: string
  meaning: Localized
}

export interface Word extends Support {
  formation: 'simple' | 'compound' | 'other'
}

export interface Sentence {
  id: string
  words: string[]
  punctuation: '。' | '？' | '！'
  pinyin: string
  translation: Localized
  grammar: string[]
}

export interface Grammar {
  id: string
  title: Localized
  explanation: Localized
}

export interface Dialogue {
  id: string
  title: Localized
  sentences: string[]
}

export type Passage = Dialogue
