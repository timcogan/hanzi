# Educational data schema

The course is a versioned static graph. [TypeScript definitions](../src/data/types.ts) specify stored fields. [The course index](../src/data/index.ts) exports the arrays consumed by the application and validator. Every record has a stable string ID scoped to its collection. A word, component and character can all have ID 水 without sharing progress. Keep IDs stable across releases or supply a progress migration.

## Entities and links

| Collection | Key and contents | References |
| --- | --- | --- |
| `components` | Single graphic form and localized gloss | A form can have different functions in different characters |
| `characters` | Simplified glyph, traditional form, simplified stroke count and radical, mnemonic, optional historical note | Ordered readings, parts, vocabulary and example IDs |
| [Common characters](COMMON.md) | Simplified glyph, readings, English definition and variants | Each lesson shares its ID with one dictionary row |
| [`dictionaryLabels`](../src/data/dictionaryLabels.ts) | A selected sense, its primary pinyin and traditional spelling, and a bilingual gloss | Links to a dictionary ID outside `characters` and `support`. The validator checks readings and variants against the original rows. |
| `readings` | Glyph plus a hyphen and marked pinyin, tone number, localized meaning | One character, e.g. `大-dà` and `大-dài` |
| `support` | Other single glyphs with traditional form, pinyin and gloss | Used to complete words, without a standalone lesson |
| `words` | Simplified spelling, traditional form, pinyin, localized meaning and formation | Each code point resolves to a lesson or a support entry |
| `grammar` | Slug, localized title and explanation | Referenced by sentences |
| `sentences` | Slug, ordered word IDs, final punctuation, pinyin, localized translation | One or more grammar IDs |
| `dialogues`, `passages` | Slug and localized title | Ordered sentence IDs |
| Audio | Recording ID, filename, source, checksum and licensing information | [Audio manifests](../public/audio/) map recordings to readings, words and sentences |
| Exercises | Generated ID `exercise:<skill>:<entity ID>` | [Exercise factory](../src/graph.ts) pairs an entity with a skill from [the review model](../src/engine/model.ts) |

Use NFC Unicode. A single glyph may span more than one UTF-16 code unit, so iterate Chinese strings by code point. The course uses the same simplified IDs in both display modes. Link records by ID because the study path and source rows have different orders. If contextual traditional spelling differs from character-by-character substitution, add an explicit word exception and a regression test before including it.

An ordered `parts` edge holds a component ID and a role. `graphic` describes a visible shape, `semantic` a meaning cue and `phonetic` a sound cue. Repeated edges matter. 林 contains 木 twice. A radical can differ from the visible component and the role is independent of the dictionary radical. An empty list means that the lesson provides no decomposition. The list does not encode historical stroke order or exact stroke geometry.

For example, 晴 has semantic 日 and phonetic 青. The word 晴天 has a separate definition and links onward to the sentence `sunny`, 今天是晴天。 That sentence illustrates `identity` and is the first line in the passage `on-the-mountain`. Each level can be looked up without awarding credit at another level.

## Pronunciation and translation

The first linked reading is the focus of a character lesson. Marked pinyin and an integer tone from 1 through 5 are both required. Tone 5 is neutral and has no tone mark. The validator follows [the tone mark placement rules in Routledge Course in Modern Mandarin Chinese](https://s3-eu-west-1.amazonaws.com/s3-euw1-ap-pe-ws4-cws-documents.ri-prod/chinese-studies/9780415472517/Textbook_Lesson_1.pdf#page=12) for vowel-bearing syllables.

Word pronunciations are explicit. The lesson and validator use the same [word-specific reading](../src/data/pinyin.ts) for a character such as 大 in 大夫. The [validator](../scripts/validate.ts) also accounts for word-final neutral tones such as 睛 in 眼睛. Add regression tests when extending either rule. Formation is currently `simple`, `compound` or `other`. The word gloss is independently authored in each case.

The sentence builder joins lexical pinyin with one space per word boundary. An example can discuss changes in connected speech separately. For example, 你好 displays nǐ hǎo, and the greeting pattern explains ní hǎo. Display text joins word IDs and then adds the sentence punctuation. Repeated tokens are valid. Translations, glosses and explanations are full `{en, es}` values. They are never inferred by concatenating translations of the parts.

## Character supplements

[Form rows](CHARACTER-FACTS.md) store a glyph, stroke count, radical and optional graphic description. The glyph can be a traditional variant. Progress stays with the simplified character ID. [Spanish glosses](SPANISH.md) use the same ID and describe one possible sense. Only the starter course explicitly binds meanings to individual readings. Dictionary-based examples use aligned syllables for the word position and label the broader character sense separately.

## Review examples

The [context lookup](../src/data/contexts.ts) uses the simplified character ID. Examples are display data with no separate schedule or progress fields. The lookup starts with [bilingual review examples](../src/data/reviewExamples.ts) and then scans course sentences in order. A lesson’s first linked sentence takes priority. Otherwise the first available example wins, so one sentence can serve several characters.

| Source | Stored fields | Display |
| --- | --- | --- |
| Course sentence | Existing sentence and its word IDs | Join the words and punctuation, derive the traditional form, keep the sentence pinyin and both translations |
| Bilingual review example | Object keyed by ID with `simplified`, `traditional`, `pinyin`, `en`, `es` | One word, phrase or sentence with a translation in each language |
| [CC-CEDICT extract](../src/data/word-context.json) | Array of `[id, simplified, traditional, pinyin, en]` rows | Dictionary word and English sense |
| [Example translations](../src/data/word-translations.json) | Character ID to `[simplified, es]` or `[simplified, es, traditional, pinyin, en]` | The short row pins the exact dictionary word. A complete row replaces the selection for this character and its related uses. |
| [English study glosses](../src/data/english-glosses.json) | Character ID to English sense | Shares keys with the Spanish character supplement. Both are separate from the original Unihan definition. |

[ReviewContext](../src/ReviewContext.tsx) loads the bundled dictionary extract on demand. For example, `["脑","电脑","電腦","diàn nǎo","computer"]` supplies the word for 脑. Its translation row pins 电脑 to “computadora”. Both Chinese forms must have the same number of code points. The component finds every occurrence of the ID in the simplified text and colors the corresponding positions orange in the selected script. Preserve the whole traditional word when a glyph has multiple variants.

The extract and bilingual review examples separate syllables with spaces. Course examples can show the spoken tone of 一, as in 一匹马 (yì pǐ mǎ). The [provenance manifest](../src/data/provenance.json) lists word-specific neutral syllables under `reviewExamples.neutralReadings` for cases such as 朋友 (péng you). The `reviewExamples.traditionalWords` table documents spellings that depend on the word, such as 面条 → 麵條. Reused course sentences retain the word spacing and lexical tones described above. See [regeneration and source checks](PROVENANCE.md#review-word-extract).

## Validation and review

1. Add or edit records in `src/data`. Keep lessons in editorial order. Reference existing IDs wherever possible.
2. Update [the provenance manifest](../src/data/provenance.json). Each collection lists its review status and sources. Add an entry to `structure` for a decomposition, to `history` for a historical explanation or a semantic or phonetic role, and to `lexical` for a multi-character word. Keep invented associations in `mnemonic`.
3. Run `npm run validate` for links, tone spelling, required translations, variants, source declarations and other invariants. Run `npm test` for negative cases, audio checks and learning behavior.
4. A fluent reviewer still needs to check senses in context, spelling, regional conventions, the appropriateness of component claims, natural translations and recording alignment. A successful build never changes review status.

The validation tool checks local metadata without fetching external links. See [review scheduling and storage](REVIEW.md) for the separate, private learner snapshot.
