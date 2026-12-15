import type { Character, Tone } from './types'

// Match an explicit lexical reading before applying any neutral final.
// Substring matching would select dà in dàifu instead of dài.
const alternateReadings: Record<string, Record<string, string>> = { 大夫: { 大: 'dài' } }

export function readingForWord(word: string, character?: Character) {
  if (!character) return
  const alternate = alternateReadings[word]?.[character.id]
  return alternate
    ? character.readings.find((reading) => reading.pinyin === alternate)
    : character.readings[0]
}

const vowels = ['āáǎàa', 'ēéěèe', 'īíǐìi', 'ōóǒòo', 'ūúǔùu', 'ǖǘǚǜü']

// For the course's vowel-bearing syllables. A neutral syllable receives tone 5.
export function toneOf(pinyin: string): Tone | null {
  let plain = ''
  let marked = -1
  let tone: Tone = 5
  for (const letter of pinyin) {
    const row = vowels.find((row) => row.includes(letter))
    if (row && row.indexOf(letter) < 4) {
      if (marked !== -1) return null
      marked = plain.length
      tone = (row.indexOf(letter) + 1) as Tone
    }
    plain += row ? row[4] : letter
  }
  if (!/^(?:[zcs]h|[bpmfdtnlgkhjqxrzcswy])?[aeiouü]{1,3}(?:ng?|r)?$/.test(plain)) return null
  const main = plain.search(/[ae]|ou/)
  const expected = main < 0 ? plain.search(/[aeiouü](?![aeiouü])/) : main
  return marked === -1 || marked === expected ? tone : null
}
