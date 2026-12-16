# Provenance and review

This edition is a draft. Sources and checks are intentionally tracked separately from pedagogical approval. The site links to machine-readable records from **About Hanzi**.

| Manifest | What it tracks |
| --- | --- |
| [Curriculum](../src/data/provenance.json) | Version, review status, checked date, attribution, exact citation links, modifications, collection-level status and pinned Unicode and CC-CEDICT inputs |
| [Character forms](../src/data/character-facts-provenance.json) | [Unihan counts, radicals and BabelStone graphic descriptions](CHARACTER-FACTS.md), source notices, filters and output checksum |
| [Spanish glosses](../src/data/spanish-provenance.json) | [Draft character senses](SPANISH.md), source checks, license and output checksum |
| [Native clips](../public/audio/manifest.json) | Source revision, filename, original recording notices, recording IDs and checksums |
| [Synthetic clips](../public/audio/synthetic.json) | Voice and model hashes, training credit, explicit spoken input, output hashes and review status |
| [Art and font subsets](../public/assets.json) | Image origins, filenames, transformations, fonts, terms and links to other manifests |
| [Dependency lock](../package-lock.json) | Exact package versions and integrity values. [Disclosures](../scripts/disclosures.mjs) assembles notices from these installed files |

## Review states

- A **dictionary or database reference** identifies where metadata was checked. The optional [Unihan comparison](CURRICULUM.md) verifies selected fields against a pinned source.
- A **source-adapted note** summarizes a specific entry in the history or structure map. The app displays origin information separately from inventions.
- An **original example** is instructional material written for these lessons. A **memory aid** suggests a way to remember the shape. Neither is a citation for historical development.
- **Draft** means an editor still needs to review the instructional material. This includes AI-assisted content and translations even when automated checks have passed. No current lesson claims human approval.

## Review word extract

[CC-CEDICT contributors](https://cc-cedict.org/wiki/) maintain the Chinese–English dictionary published by [MDBG](https://www.mdbg.net/chinese/dictionary?page=cc-cedict). Both the release page and archive header specify [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The [attribution notice](../ATTRIBUTION.md#lessons-and-illustrations) covers the adapted extract. The app ships the extract locally and never contacts MDBG during study.

| Pinned release | Value |
| --- | --- |
| Published | `2026-12-14T02:06:03Z`, 125,589 entries |
| UTF-8 gzip archive | `cedict_1_0_ts_utf-8_mdbg.txt.gz` |
| Archive SHA-256 | `1734cbc5052cd735adc3bc454df5461e4edac29c3de0e2d9817c34be649f4d61` |
| [Extract](../src/data/word-context.json) SHA-256 | `f88218376ef9867a189b676cd7fa4a3073cbadc9b8c6a43d4777b9059577c90a` |

The [offline generator](../scripts/generate-context.ts) filters entries to two through four Han characters, aligns both scripts with the reading, converts numbered pinyin to tone marks and selects one concise English sense. It omits certain register labels, annotations and sensitive terms. It ranks candidates using readings, variants, familiar words, the frequency of neighboring characters and editorial preferences. The output contains 3,485 rows keyed by target character. [Bilingual examples](CURRICULUM.md#characters-in-context) take precedence on 684 overlapping cards, leaving 2,801 cards for the [local example supplement](../src/data/word-translations.json). Of these, 2,709 add a Spanish translation to a pinned dictionary word. The other 92 supply an editorial selection with both script forms, pinyin and translations. The generator uses the supplement’s simplified words as preferences. The lesson and review views use these localized entries. Lessons may also show related words from the same extract. Bilingual examples also cover all 15 characters missing from the extract. The bilingual example supplement and the 2,820 [short English character glosses](../src/data/english-glosses.json) are AI-assisted adaptations and additions under CC BY-SA 4.0. The [manifest](../src/data/provenance.json) pins both files. All selections await human language review.

The [bilingual review examples](../src/data/reviewExamples.ts) also contain a selection of words for the extended watercolor cards. Of the 490 new contexts, 481 matched both script forms and the reading of a word in the pinned CC-CEDICT archive. The other nine are original phrases or sentences. The project selected senses, adapted glosses and added Spanish translations. These materials use the same CC BY-SA 4.0 terms. The [manifest](../src/data/provenance.json) records neutral readings and traditional spellings for words that need additional context. A dictionary match does not verify a translation or a picture.

### Regenerating the extract

With project dependencies installed, obtain the exact gzip archive from the release above. Keep it outside the repository. From the project root, run the following with the local archive path.

```sh
npx --no-install tsx scripts/generate-context.ts /path/to/cedict_1_0_ts_utf-8_mdbg.txt.gz
npm run validate
npm test
```

The generator verifies the compressed file hash before decompressing, rewrites `src/data/word-context.json` and prints the missing IDs and output hash. Compare the output with the pinned hash and inspect the diff. The MDBG download changes over time. A newer archive fails the hash check. For an intentional update, verify its license and header, revise the pinned date and hash in the generator, regenerate and review changed entries and coverage. Update the manifest, hashes, tests and attribution with the new revision. Regular builds use the checked-in extract.

## Editorial checklist

Record review evidence per entity ID, field or recording and content revision. Retain the source URL, author, license, date retrieved, exact upstream version or hash where possible and what changed. For web references without pinned revisions, preserve the cited page link and recheck the entry before approving a new release.

1. Check both forms and regionally appropriate variants, the actual radical and stroke convention, each reading and the intended sense. Compare cited historical and component roles with specialist sources. Remove uncertain claims.
2. Ask fluent reviewers to read each example aloud, inspect tokenization, word formation, alternate readings, classifiers, dictionary pinyin and tone changes. Have English and Spanish editors independently verify natural translations, instructions and grammar explanations.
3. Match each audio file to its token and pinyin, listen at full speed and check both source labels and fallback behavior. Record the exact approved file hash. Flag unnatural connected speech for replacement.
4. Run the validator and tests. Add revision-specific reviewer, language, date and decision metadata before changing the status of any item. Reopen changed items for review. Keep the course review status current in the manifest. The build performs no automatic approval.

See [source evaluation](CURRICULUM.md), [audio research](AUDIO.md) and [reuse notices](../ATTRIBUTION.md). The project makes no request for a live dictionary or remote generation during study.
