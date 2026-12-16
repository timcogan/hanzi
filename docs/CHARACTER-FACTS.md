# Character forms, stroke counts and graphic components

[Character facts](../src/data/character-facts.json) covers the [3,500 study characters](COMMON.md) and 1,334 additional forms listed as traditional alternatives by Unihan. Each glyph is a separate lookup key. For example, 妈 has six strokes and 媽 has thirteen. These entries describe ways to write a character. They do not introduce more steps on the study path.

Each row contains a glyph, a positive integer stroke count, a radical and an ideographic description sequence (IDS) or an empty string. The [lookup module](../src/data/characterFacts.ts) preserves component order and repetition. For example, 林 contains 木 twice. A missing split leaves `parts` empty and `layout` null. The [manifest](../src/data/character-facts-provenance.json) records the source versions and checksums. The row checksum uses SHA-256 over UTF-8 `JSON.stringify(rows)`.

## Interpretation and attribution

- **Counts and radicals.** [Unicode Unihan 17.0.0](https://www.unicode.org/reports/tr38/tr38-40.html) supplies `kTotalStrokes` and `kRSUnicode`. Some dictionaries index a glyph under multiple radicals. Hanzi selects the first Unicode index and maps it through [CJKRadicals.txt](https://www.unicode.org/Public/17.0.0/ucd/CJKRadicals.txt), keeping apostrophes in simplified radical numbers. As in the introductory lessons, 艸 and 靑 display as 艹 and 青. A radical can differ from the shape seen in a character. For example, 洋 is indexed under 水 and written with 氵 on the left. [Unicode License v3](../src/data/UNICODE-LICENSE.txt) applies.
- **Graphic components.** Andrew West (魏安), [BabelStone IDS](https://www.babelstone.co.uk/CJK/IDS.TXT), 27 June 2025. [Header note 2](https://www.babelstone.co.uk/CJK/IDS.TXT#:~:text=anyone%20is%20free%20to%20make%20use%20of%20the%20IDS%20data) states that “anyone is free to make use of the IDS data provided in this file for personal or commercial purposes”. The author permits reuse without attribution and waives copyright claims on the presentation format. The extracted descriptions refer to the mainland Chinese glyph convention (`G`), including for traditional characters. Regional typefaces can differ.
- **Fonts.** The optional generator checks the character map of [Noto Sans CJK SC Regular 2.004](https://github.com/notofonts/noto-cjk/blob/Sans2.004/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf). Hanzi packages only the required subsets with the [SIL Open Font License 1.1](../public/fonts/NOTO-LICENSE.txt). See the [asset manifest](../public/assets.json).

## Selection and limitations

The generator keeps one explicit mainland description with two or three directly representable components. Accepted layouts are side by side, stacked, and full or partial enclosure. It skips virtual source tags, disputed alternatives, placeholders, nested operations, rotations, overlaps and any component missing from the bundled font source. This gives 2,997 graphic descriptions among the 3,500 study characters, including 2,977 of the 3,470 dictionary entries. Across all 4,834 forms there are 4,173 descriptions.

These shapes support visual recognition. They do not establish historical, semantic or phonetic functions. The introductory lessons retain their separately sourced teaching explanations. The remaining reference data awaits human pedagogical review.

## Explorer filters

Stroke count and component filters use the displayed glyph. When a traditional card shows multiple alternatives, both filters use the simplified headword. For example, 发 has five strokes, while its traditional forms 發 and 髮 have different counts. A component matches the dictionary radical, any direct graphic part or a shape identified by the corresponding introductory lesson. The selector lists all named lesson components and additional radicals and shapes appearing in at least 15 entries for the selected script.

To find a less frequent shape, type its glyph into the Explore search box. Exact matches in either script appear first, followed by characters that use the shape in the selected script, in study order. For example, typing 包 brings up 包 before 跑 and 抱. Selecting eight strokes narrows the simplified results to 抱, 饱, 泡 and 苞.

## Reproduce the extract

Use the pinned [Unihan archive and radical table](../src/data/provenance.json) and the IDS and font sources in the [facts manifest](../src/data/character-facts-provenance.json). Keep downloads outside the repository. The importer validates the input hashes and reads the files locally. If the upstream IDS file changes, obtain the pinned version or review the differences before updating the manifest.

The optional maintenance steps below use Python 3, FontTools 4.69.1 and Brotli 1.2.0 or later in an isolated environment. Run from the repository root with the project dependencies installed and `SOURCES` set to the source directory.

```sh
python3 scripts/generate-character-facts.py \
  "$SOURCES/Unihan.zip" "$SOURCES/CJKRadicals.txt" \
  "$SOURCES/IDS.TXT" "$SOURCES/NotoSansCJKsc-Regular.otf"
bash scripts/fonts.sh "$SOURCES/NotoSansCJKsc-Regular.otf"
./node_modules/.bin/tsx --test tests/character-facts.test.ts
```

The font script regenerates all three subsets. Compare the glyph sets and review any unrelated font differences before committing. Normal builds and the learner's browser use checked-in files and need no Python or source downloads.
