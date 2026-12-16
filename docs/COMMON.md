# Common character reference

The [Chinese Ministry of Education](https://www.moe.gov.cn/srcsite/A19/s229/201310/t20131015_159487.html) identifies 3,500 common characters in the first tier of the 2013 通用规范汉字表. This is a useful long-term reading goal. Learners can start reading simpler passages much earlier. Vocabulary, grammar and context also shape comprehension. This count alone cannot establish proficiency.

## Data and scope

From **Settings** or **Review → Progress**, select the **Edit character goal** pencil to choose a target from 1 to 3,500. The default covers the whole list. The [learned count](REVIEW.md#learned-characters-and-recommendations) measures how many distinct character lessons or dictionary entries you have opened. It tells you how far you have explored the list. Recall can vary across skills and over time. You can practice as much as you like each day.

On **Learn** (`/`), browse the numbered path below the illustrated banner, 30 cards at a time. **Explore** (`/hanzi`) opens the full list of 3,500 characters in the same order as Learn. Both views have the same range selector, starting at 1–30 and ending at 3,481–3,500. A search or filter change starts at the first matching range. Search by either script, pinyin with or without tone numbers, tone or available glosses. Stroke and component filters search the entire list in the displayed script. The picker includes teaching components and frequent [shapes and radicals](CHARACTER-FACTS.md). When several traditional alternatives appear together, counts and structural filters use the simplified form. Filter by **Learned** for characters whose lessons you have opened or **New** for the rest. Searching or browsing results alone leaves both lists unchanged.

Open a character to see its readings and try [tone practice](AUDIO.md). The vowel-less interjection hng for 哼 appears without a tone assignment. Its other reading, hēng, has a first-tone template. Outside the guided course, only recognition has a review schedule.

Every character has an English and a [Spanish gloss](SPANISH.md). The [dictionary labels](../src/data/dictionaryLabels.ts) adapt one sense for a given reading. The Hanzi dictionary provided a second check on the meanings associated with the readings of [地](https://zdic.net/hans/地), [著](https://zdic.net/hans/著) and [着](https://zdic.net/hans/着). Explore uses the same local watercolors as Learn, including in search and filtered results. Select a picture to open the character. The detail view and the revealed review card show the same image. Open the entry for all readings and the original English dictionary definition where available. Short study glosses are drafts. The first example always includes a translation in both languages. Additional dictionary examples available only in English carry a language label in Spanish mode. The interface supplies the terms “aluminum” and “aluminio” for [铝](https://zdic.net/hans/%E9%93%9D), absent from the source glosses. The display layer also corrects 氢 to “hydrogen” using the CC-CEDICT entry for 氫/氢, and renders Yijing symbols as hexagram numbers for font compatibility. The original data files remain reproducible.

Each dictionary lesson starts with the review example. When available, it also shows distinct dictionary words containing the same character, up to three examples in total. Select a character in a word to see the pinyin at its position and follow a link to its lesson. Isolated syllable clips demonstrate dictionary tones. Every primary example has local audio. Additional words offer playback when a recording exists. Use **Ask AI** for a locally prepared prompt about an illustration, grammar or similar characters. Check the text before sharing with an external service.

## How the path is ordered

The list includes positions 1 through 3,500 of [Unihan 17.0.0, kTGH](https://www.unicode.org/reports/tr38/tr38-40.html#kTGH). The [first 37 characters](CURRICULUM.md) interleave 30 guided lessons with seven existing dictionary cards for standalone components. Each appears once in the path. The remaining 3,463 entries are dictionary cards that still need editorial review for teaching use.

[Unihan kHanyuPinlu](https://www.unicode.org/reports/tr38/tr38-40.html#kHanyuPinlu) supplies reading counts for 2,755 characters on the list, including all 37 introductory characters. We sum the counts across readings for each character. The remaining 2,718 dictionary cards with counts appear in descending order of that total, with ties resolved by `kTGH` position. The 745 without counts come last in `kTGH` order. These counts reflect the source corpus. A missing count tells us nothing about how often a character occurs.

The [generator](../scripts/generate-common.ts) stores dictionary rows in `kTGH` order and writes the [IDs](../src/data/common-ids.json) in frequency order. [commonIds.ts](../src/data/commonIds.ts) puts the 37 introductory characters first and removes duplicates. Recommendations, browsing and new-character practice all use this sequence.

## Dictionary fields

Each [dictionary row](../src/data/common-data.json) stores four strings in order.

1. The character itself serves as the stable ID. The small [ID list](../src/data/common-ids.json) allows progress checks without loading all glosses.
2. A space-separated list starts with a common mainland [kMandarin reading](https://www.unicode.org/reports/tr38/tr38-40.html#kMandarin) and includes distinct additional readings from [kTGHZ2013](https://www.unicode.org/reports/tr38/tr38-40.html#kTGHZ2013). Of these 3,500 characters, 431 have multiple readings in this extraction. Readings and senses are independent fields.
3. The complete English [kDefinition](https://www.unicode.org/reports/tr38/tr38-40.html#kDefinition) is included where available. The source has no gloss for 铝. Definitions may cover several senses and readings. For example, the gloss for 发 includes hair, a sense pronounced fà, while the primary reading is fā.
4. [Traditional alternatives](https://www.unicode.org/reports/tr38/tr38-40.html#kTraditionalVariant) are concatenated in source order, excluding the ID itself. The loader splits these by Unicode code point. Simplified and traditional forms can overlap and correspondence can depend on the word. For example, 发 may correspond to 發 or 髮.

The [manifest](../src/data/provenance.json) records checksums for the source archive, dictionary rows and frequency-ordered IDs. Copyright © 1991–2026 Unicode, Inc. Keep the [Unicode License v3 notice](../src/data/UNICODE-LICENSE.txt) with redistributed data. The production build supplies this notice at `/UNICODE-LICENSE.txt`.

## Reproduction

Normal builds and tests use the checked-in files. To regenerate from the pinned archive, install the project dependencies and `unzip`, then run these commands from the repository root.

```sh
data_dir="$(mktemp -d)"
curl -fLSs https://www.unicode.org/Public/17.0.0/ucd/Unihan.zip -o "$data_dir/Unihan.zip"
./node_modules/.bin/tsx scripts/generate-common.ts "$data_dir/Unihan.zip"
./node_modules/.bin/tsx --test tests/common.test.ts
```

The generator verifies the archive digest before extraction. The [validator](../scripts/validate.ts) hashes the parsed ID string for `idsSha256` and the compact `JSON.stringify` representation of the parsed dictionary rows for `rowsSha256`, both in UTF-8. File formatting changes leave those digests intact. The tests check dictionary integrity, ID coverage, study order, primary readings, variants and course overlap. Review changes to both generated files before updating pinned digests.
