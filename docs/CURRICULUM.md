# Starter curriculum

**Status** — AI-assisted editorial draft pending human review. Dictionary checks and automated tests cover specific fields. A fluent reviewer still needs to assess each teaching choice, translation and spoken example. The [provenance manifest](../src/data/provenance.json) records collection status, authors, adaptations, licenses and article links. The [schema](SCHEMA.md) describes the entities behind the lessons.

## What a beginner learns

**Learn** shows one numbered path of 3,500 characters. You can open any entry at any time. The first 37 combine 30 guided lessons with seven dictionary-based lessons. Each has a watercolor memory aid.

木 火 山 水 日 月 人 口 大 小 一 天 林 明 今 我 喝 你 女 子 好 马 吗 是 有 不 茶 心 想 青 言 请 情 清 晴 目 睛

The first six characters represent familiar things. 木 (“tree”) matches the tree in the banner. Next come 火 (“fire”), 山 (“mountain”), 水 (“water”), 日 (“sun”) and 月 (“moon”). The first few cards already give learners the characters for two words, 火山 (“volcano”) and 山水 (“landscape”).

Later, learners can recognize 口 in 喝 and build 我喝水 (“I drink water”). They can study other parts, such as 曷 in 喝, within the lesson itself.

The seven dictionary cards introduce 一, 女, 子, 马, 心, 言 and 目 as characters before they appear as components in later lessons. For example, 女 and 子 come before 好, 马 before 吗, and 目 before 睛. The form 讠 in 请 connects back to 言. These connections guide the sequence without locking any card.

The remaining 3,463 entries are [dictionary-based lessons](COMMON.md) ordered by available character frequency counts. Each shows the character in up to three words or phrases, with script-specific stroke and radical information. If a [graphic split](CHARACTER-FACTS.md) is available, learners can use the layout to recall the shape. Only the guided course assigns component functions. Guided lessons show each word in a sentence. Select a word for its definition. Where a breakdown is available, the components show meaning, pronunciation or shape. **Related characters** links open other lessons. Opening a character lesson or dictionary entry counts it once toward the character goal. **Done** adds that character to [Review](REVIEW.md) and opens the next unfinished lesson without a grade.

Character recognition, word recall and sentence construction get separate practice records. For example, 木头 means “wood” in 这是木头。 Its second syllable has neutral tone, and the isolated gloss “head” for 头 would make a poor translation of the compound.

The 48 vocabulary entries include particles and measure words. Sixteen supporting glyphs complete the words in examples without adding a full lesson for each one. The 35 segmented sentences connect to 15 grammar points. A beginner can see an unfamiliar word in context and open its definition immediately. The sentence can include unfamiliar characters alongside the one being studied.

The [source data](../src/data/examples.ts) retains two short dialogues and a descriptive passage for validation. The app presents the examples within lessons and review cards.

## Characters in context

Each character in [Review](REVIEW.md) appears in a sentence, phrase or word. Try to read the character in orange before revealing the meaning. Use the example to check how the reading and sense fit the surrounding text. For instance, 电 means “electricity” and 电脑 means “computer”. Seeing 电脑 on the card for 电 leaves the vocabulary schedule unchanged.

| Examples shown | Characters covered | Language support |
| --- | ---: | --- |
| Existing course sentences, shared across cards | 46 | English and Spanish |
| [Bilingual words, phrases and sentences](../src/data/reviewExamples.ts), including adapted CC-CEDICT entries | 653 | English and Spanish |
| [Dictionary words and editorial examples](PROVENANCE.md#review-word-extract) | 2,801 | English and Spanish |

Each character has a local illustration and a spoken example in context. The extra phrases and dictionary words provide reading cues without adding full vocabulary or grammar lessons. All examples and the selection of dictionary senses remain pending human language review.

## A cumulative example

| Sentence | One change to notice |
| --- | --- |
| 我喝水。 | The speaker comes first, then the action and its object. |
| 我想喝水。 | Put 想 before the action to express a wish. |
| 我不想喝水。 | Put 不 before 想 to negate the wish. |
| 我想喝茶。 | Return to the affirmative and change the drink. |
| 我今天想喝茶。 | Put 今天 before the verb phrase. 喝 keeps its form. |

In sentence practice, learners arrange words to match a translation. Other word orders may also make grammatical sentences. In the last example, 今天我想喝茶。 is possible too. An exact match to one line does not establish general writing ability.

## Editorial conventions

- **Readings.** Teach the selected sense in its context. For example, 大 is dà for “big” and dài in 大夫 (dàifu, “doctor”). The reading list is selective. Display lexical tones, including unmarked neutral syllables. Explain changes in speech in the relevant lesson, as with 一口水.
- **Shape and history.** The mnemonic is an invented memory aid. A separate origin field summarizes a cited source for ten lessons. A shape alone does not establish historical function. The 日 and 月 in modern 明 are useful visual landmarks. The [history of 明](https://www.dong-chinese.com/wiki/明) deserves a separate discussion.
- **Sound families.** Compare [清](https://www.dong-chinese.com/wiki/清) qīng with [晴](https://www.dong-chinese.com/wiki/晴) qíng and [请](https://www.dong-chinese.com/wiki/请) qǐng. [睛](https://www.dong-chinese.com/wiki/睛) jīng even has a different initial. A phonetic part is a clue. Verify each pronunciation in the intended word.
- **Scripts.** Counts, radical labels and component edges describe the simplified lesson forms. Traditional spellings are selected for this vocabulary. The component 氵 is the water form on the left of 清, whose dictionary radical is 水. Use character variants in context, especially when one simplified glyph maps to multiple traditional forms.
- **Review.** For a new entry, provide citations, identify the sense and regional convention, and check pinyin and word boundaries against audio. Review both translations in the context of the entire passage. Record a human reviewer and the reviewed version before changing status. Reopen changed entries for review. Keep corrections to historical claims separate from imaginative teaching prompts.

## Source checks

The course adapts material from [Chinese Character Wiki](https://www.dong-chinese.com/wiki), [Wiktionary](https://en.wiktionary.org/) and [Unihan](https://www.unicode.org/reports/tr38/). Chinese Character Wiki and Wiktionary contributors receive credit through the article links in the manifest. Their selected material is shortened, localized and reorganized here under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See the [Wikimedia reuse terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content). Consult each article’s verification status and sources before expanding the history notes. The [Unicode license notice](../src/data/UNICODE-LICENSE.txt) accompanies the Unicode data. Oxford’s [Elementary Chinese Grammar](https://www.ctcfl.ox.ac.uk/media/pages/pdf/lang-work_grammar-database_grammar-database-for-hard-copy.pdf) provided a reference for checking questions, dates and time expressions. The lesson explanations are original.

Run `npm run validate` for the offline graph checks. Editors can additionally compare the 46 glyph records with the pinned Unicode 17.0.0 release. With dependencies installed and `curl` and `unzip` available, run the following from the project root.

```sh
data_dir=$(mktemp -d)
curl -fLSs https://www.unicode.org/Public/17.0.0/ucd/Unihan.zip -o "$data_dir/Unihan.zip"
curl -fLSs https://www.unicode.org/Public/17.0.0/ucd/CJKRadicals.txt -o "$data_dir/CJKRadicals.txt"
npx --no-install tsx src/data/check-unihan.ts "$data_dir/Unihan.zip" "$data_dir/CJKRadicals.txt"
```

The [comparison script](../src/data/check-unihan.ts) verifies both SHA-256 hashes against the manifest before processing the files. It checks primary readings, alternate readings, allowed traditional forms, simplified stroke counts and radicals. It presents 艸 as 艹 and 靑 as 青 for search. A match confirms that a variant exists in the source. Selecting the right variant for the meaning still requires editorial review. The site and normal CI runs need no downloaded dictionary.

## Candidates for future editions

These sources were evaluated on 2026-12-14. None of their datasets, code or assets are bundled in the starter course.

| Candidate | Decision |
| --- | --- |
| [Hanzi Writer](https://github.com/chanind/hanzi-writer) and [its data](https://github.com/chanind/hanzi-writer-data) | The renderer uses MIT. Its stroke data has a separate [Arphic Public License](https://raw.githubusercontent.com/chanind/hanzi-writer-data/master/ARPHICPL.TXT). A future writing module should use a local data loader, check regional forms, include the full license and review any changes to the data against its modification terms. |
| [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) | [COPYING](https://github.com/skishore/makemeahanzi/blob/master/COPYING) assigns LGPL-3.0-or-later to dictionary.txt and the Arphic Public License to graphics.txt. Treat them as distinct imports. The latter also underlies Hanzi Writer data, so one stroke source would suffice. |
| [SUBTLEX-CH](https://www.ugent.be/pp/experimentele-psychologie/en/research/documents/subtlexch) | The authors offer character and segmented word counts separately. Both could inform conversational sequencing. Film subtitles sample a particular register. [Cai and Brysbaert’s paper](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0010729) carries CC BY. Confirm the exact file’s redistribution terms before copying tables from the university site. |
| [wordfreq](https://github.com/rspeer/wordfreq#license) | Possible second signal for common vocabulary. Its code uses an Apache license, and the data is offered under CC BY-SA 4.0 with upstream attribution requirements. Compare its Chinese tokenization to course word boundaries before using its rankings. |
| [Tatoeba downloads](https://tatoeba.org/en/downloads) | Candidate for directly linked Mandarin, English and Spanish sentences. Check the [reuse guide](https://en.wiki.tatoeba.org/articles/show/using-the-tatoeba-corpus), preserve each sentence ID and author, distinguish CC BY 2.0 FR from explicitly marked CC0 text, and review each translation. Audio licensing is contributor-specific. |
| [AllSet Chinese Grammar Wiki](https://resources.allsetlearning.com/chinese/grammar/) | Useful for topic discovery. The [UD Chinese Beginner treebank](https://universaldependencies.org/treebanks/zh_beginner/index.html) identifies its Wiki source and derivative data as CC BY-NC-SA 3.0. Current upstream permission for unrestricted reuse was not verified. Leave these materials out of the reusable curriculum. |
| [Mandarin Wikibook](https://en.wikibooks.org/wiki/Chinese_(Mandarin)) | Another reference for particles, word order and classifiers. For an adaptation, check the exact page revision, credit the contributors, preserve the CC BY-SA terms under the [Wikimedia policy](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content), and verify each example independently. |
