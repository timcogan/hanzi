import { characters, sentences } from './index'
import { reviewExamples } from './reviewExamples'
import { textOf, traditional } from '../graph'

// Prefer the sentence selected for this lesson. Supporting characters can
// also reuse the same sentence, even if they only have a dictionary entry.
const primary = new Map(characters.map((c) => [c.id, c.examples[0]]))
const examples = new Map(Object.entries(reviewExamples))
for (const sentence of sentences) {
  const simplified = textOf(sentence)
  const example = {
    simplified,
    traditional: sentence.words.map(traditional).join('') + sentence.punctuation,
    pinyin: sentence.pinyin,
    ...sentence.translation,
  }
  for (const id of sentence.words.join('')) {
    if (primary.get(id) === sentence.id || !examples.has(id)) examples.set(id, example)
  }
}

export const bilingualExample = (id: string) => examples.get(id)
