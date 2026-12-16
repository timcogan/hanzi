# Spanish character glosses

The [Spanish supplement](../src/data/spanish-glosses.json) adds 2,820 short glosses. The 30 guided characters, 649 other bilingual entries and the separate label for 铝 keep their course wording. Together they cover all 3,500 [study characters](COMMON.md). The app uses local data and needs no translation service.

## Scope and review

The supplement is an **AI-assisted draft awaiting human linguistic review**. Each key is a simplified study character. Its value gives one useful Spanish sense or usage hint. The gloss belongs to the character as a whole. Different readings can express different senses, and the order of readings does not identify which one a gloss describes. For example, 发 can mean “enviar” when read fā and can also represent hair when read fà.

Some hints indicate how a character functions in a larger word. Both 咖 and 啡 point to sound in the transcription of “café”. The entire word 咖啡 carries the coffee meaning. The supplement leaves compound definitions and example sentences to their own data sources.

## Credits and changes

Mandarin contributors selected, shortened and localized character senses under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The [Spanish manifest](../src/data/spanish-provenance.json) links each source to the corresponding entry in the [source manifest](../src/data/provenance.json), which records the archive versions, checksums and credits.

- The starting references were character forms, readings and English [Unihan 17.0.0 definitions](https://www.unicode.org/reports/tr38/tr38-40.html#kDefinition). Copyright © 1991–2026 Unicode, Inc. Keep the [Unicode License v3 notice](../src/data/UNICODE-LICENSE.txt) with redistributed material.
- [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) supplied single-character entries to check readings and refine selected senses, including “hidrógeno” for 氢. CC-CEDICT contributors, published by MDBG. Referenced work CEDICT © 1997, 1998 Paul Andrew Denisowski. Adaptations retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Maintenance

Edit the supplement directly. When a character gains a course gloss, remove the corresponding supplemental label. Check ambiguous senses and compounds in context, update the manifest count and SHA-256 of the UTF-8 file bytes, and run the [Spanish tests](../tests/spanish.test.ts). These tests cover the character set, plain text, representative entries, source credits and the digest.

An optional offline check uses Python 3 and the pinned CC-CEDICT archive. Set `CEDICT` to its local path and run from the repository root.

```sh
./node_modules/.bin/tsx --test tests/spanish.test.ts
python3 scripts/check-spanish.py "$CEDICT"
```

The [checker](../scripts/check-spanish.py) verifies the archive checksum, converts tone marks to numbers and checks that every supplemental character shares at least one reading with a CC-CEDICT entry. This structural check cannot establish that a Spanish sense is correct or corresponds to a particular pronunciation. Normal builds and tests require only the checked-in files.
