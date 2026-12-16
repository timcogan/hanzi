# Flashcards, review scheduling and local progress

## Browsing flashcards

**Review** (`/review`) shows each selected character once in the order used by Learn, even if several skills are due or the next scheduled review is days away.

- Read the example and try to recall the meaning of the character in orange. The card for 马 shows 我有一匹**马**。 Switch to traditional Chinese to see 我有一匹**馬**。
- **Show definition** reveals the character’s pinyin, meaning and illustration. It also adds the example’s pinyin and translation or word gloss. Hide the definition to keep just the character and Chinese example.
- **Go to Lesson** below the definition opens the corresponding lesson or dictionary entry and records a view if it’s your first visit. **Back to review** and the browser’s Back button restore the revealed card in the same tab.
- **Next character** advances with the definition shown or hidden. After the last character, you can restart the list.

Browsing flashcards leaves the learned count, practice history and review schedule unchanged. Expand **Progress** to edit the character goal.

When a review is due, a link opens an optional self-assessment. Character recognition questions use the same examples as the flashcards. **Show answer** reveals its reading and meaning. Only grading your response updates the schedule. Seeing another character in the example gives it no credit.

[Example coverage](CURRICULUM.md#characters-in-context) spans all 3,500 characters. You can read each primary example in English or Spanish. The examples and word selections await human language review.

## Choosing characters to review

Expand the character list in **Review** to see your selections. To add more characters, open **Learn** and choose **Add to review** (+) on a card. Explore also has this control on its result cards. Using + alone leaves the learned count unchanged.

At the end of a lesson or dictionary card, **Done** (**Listo** in Spanish) adds the character to Review and opens the next unfinished lesson without recording a rating. Selecting a word or reading a grammar note inside the lesson leaves those items off the schedule. Rating a new character skill also adds the character automatically unless you previously removed it.

Remove a character from the expanded list and choose **Undo** if you change your mind. You can also remove characters from Learn, Explore or a character page. Removal excludes all its character skills from scheduled self-assessments. It preserves the saved intervals, history and retention estimates. Opening a lesson or attempting a bookmarked exercise leaves it off your list. To restore it, choose **Add to review** or finish the character with **Done**.

Word, grammar and sentence schedules remain independent. For example, removing the character 水 leaves the vocabulary card for the word 水 on its own schedule.

## Sharing a story prompt

1. Open **Review → Create a story with AI**. The preview uses every character counted in **Progress**, once in study order. For example, if you opened 木 and 水 and added 火 with **+** without opening its lesson, the prompt contains 木 and 水. Removing 水 from review leaves it in the prompt.
2. Choose **Fiction** (default), **Everyday life** for a dialogue or **Today’s news** for a news summary. The preview updates offline. The news prompt asks the assistant to verify a report published today, include the date and source link, and ask you for an article if it cannot verify one.
3. Drag **Story length** or use the arrow keys to choose 50 to 1,000 Chinese characters in steps of 10. The default is 50. The preview updates as you move the slider. The target applies to the Chinese story alone. The prompt also requests pinyin, a translation and explanations of new words. The assistant can use a subset of a long list and introduce essential characters.
4. Choose **Copy prompt** to paste the full text into any assistant, including a local model. If clipboard access fails, copy the selected text manually. Browsers with a [system share sheet](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) can also pass the prompt to another app you select.

You can also choose an assistant directly.

- **ChatGPT** and **Claude** receive short prompts in the chat URL. These [observed web conventions](https://dev.to/davidgomezdev/how-to-open-chatgpt-claude-gemini-perplexity-and-mistral-with-a-prompt-from-a-link-tested-5db) can change. The site may ask you to sign in or submit the prompt immediately. If the chat opens empty, use **Copy prompt** and paste the text.
- **Gemini** opens after Hanzi copies the prompt. Paste it into the chat when you’re ready.
- If either encoded chat URL would exceed 2,000 characters, all three shortcuts use copy and paste. You can also download `hanzi.txt` and attach it in a chat that accepts text files. Both methods preserve every character, even with all 3,500 selected.

Use **Copy link** to share the topic, length and character selection with another person. Their browser runs Hanzi to turn the [URL fragment](../ARCHITECTURE.md#story-links) into a prompt, leaving both learners’ progress unchanged. A chat assistant fetching the page may never see the fragment or run Hanzi, so give it the prompt text. Links created on localhost require access to that local site. [Sharing and privacy](../SECURITY.md#for-learners) explains who can read the list.

## How ratings work

The scheduler pairs an entity ID with a skill. A learner can know the shape of 水, miss its pronunciation and have no vocabulary history for 水. The scheduler does not transfer a rating between those cards.

| Entity | Skill keys |
| --- | --- |
| Character | `recognition`, `meaning`, `pronunciation`, `tone`, `speaking`, `structure` |
| Word | `vocabulary`, `recall`, `wordSound`, `hearWord` |
| Grammar pattern | `grammar` |
| Sentence | `construction` |

Each rating updates the schedule for that skill alone. Microphone pitch analysis does not award a rating. The public functions in [src/engine](../src/engine) use plain data and return an updated snapshot. Times are Unix milliseconds. The caller can supply a clock value for deterministic tests.

## Scheduling

Hanzi implements a small adaptation of [Piotr Woźniak’s SM-2 algorithm](https://super-memory.org/english/ol/sm2.htm). This gives a transparent starting schedule without trained weights or a server. The implementation is original. These defaults have yet to be calibrated against Mandarin learners.

1. Encountering an item sets `seen`. Adding it to the review queue makes the first attempt due immediately. Adding it again preserves the existing schedule.
2. A new card has ease 2.5. Successful reviews schedule the next review after one day, then six days. Later intervals equal the previous interval multiplied by the previous ease, rounded up to whole days, with a ten-year ceiling. A day in this calculation is exactly 24 hours.
3. The four ratings map to SM-2 qualities 2 through 5. Again lowers ease by 0.32, Hard lowers it by 0.14, Good leaves it unchanged and Easy raises it by 0.1. Ease stays between 1.3 and 3.
4. Again resets the successful streak and schedules a retry after ten minutes. The next scheduled success returns to a one-day interval.
5. Extra attempts are unlimited. A success ahead of schedule stays in history and increments the practice count. It leaves the previous scheduling time, due time, ease and streak intact. An early failure still triggers a retry.

For example, successive on-time Good ratings on days 0, 1, 7 and 22 produce intervals of 1, 6, 15 and 38 days. Four immediate successes on day 0 produce a single one-day interval.

## Scheduling estimates

For a card with a successful scheduled response, the estimated retention is `0.9 ** (elapsed / interval)` with both times in days. This simple heuristic gives 0.9 at the next due time. A card without a success since its last lapse has zero priority value in this formula and sorts first. Due cards are ordered by ascending estimated retention, then earliest due time. The estimate helps rank practice and carries no claim of measured recall probability.

The scheduler tracks stages for each skill independently. A skill’s stage can change even after you’ve opened its character lesson.

| Internal stage | Evidence for this skill |
| --- | --- |
| New | No card |
| Encountered | Seen or queued, no ratings |
| Practiced | Rated at least once |
| Retained | Two or more consecutive spaced successes and estimated retention at least 0.8 |
| Mastered | Retained, at least four consecutive spaced successes and a scheduled interval of at least 30 days |

The strongest applicable label wins. A lapse or a long gap can move a skill back to Practiced. An individual stage cannot establish general language proficiency.

## Learned characters and recommendations

The [character goal](COMMON.md) shows how many distinct characters you have learned against a target of 1 to 3,500. For example, opening 木 and 火 gives you 2 / 3,500 at the default setting. Opening 木 again keeps the count at two. Change the target in **Settings** or **Review → Progress**. The count measures how much of the list you have explored. It makes no claim about recall or proficiency.

A character counts as **Learned** when you open its guided lesson or dictionary detail from Learn, Explore or **Go to Lesson**. Each character counts once across scripts and languages. An unopened character stays **New** even if you find it in a search, add it to Review, reveal the definition or practice it. Removing a character from Review leaves its learned status intact.

Learn suggests the first lesson on the [3,500-character path](COMMON.md) you haven’t marked **Done**. If you’ve opened it before, choose **Continue lesson** to resume. **Done** looks ahead from the current character and wraps once to find unfinished lessons. When you finish the last one, **Done** opens Review.

## Data and recovery

Hanzi continues to store one JSON snapshot at `mandarin.progress.v1` in localStorage. A manual export named `hanzi-YYYY-MM-DD.json` contains the same fields.

| Field | v1 contents |
| --- | --- |
| `version` | Integer 1 |
| `settings` | Language, script, theme, pinyin, translation, and a `readingGoal` of 1–3,500 |
| `cards` | Map keyed by `skill:id` with timestamps, total count, consecutive scheduled successes, ease and interval |
| `viewedCharacters` | Unique IDs of characters whose lessons or dictionary details have been opened |
| `completedCharacters` | Unique IDs of characters marked **Done** |
| `removedCharacters` | Character IDs excluded from scheduled reviews |
| `history` | Ordered attempts with ID, skill, rating and time |
| `time` | Legacy study seconds by local date, preserved on import and export. Hanzi no longer tracks study duration. |

For backups that predate `viewedCharacters`, the importer carries over IDs marked **Done** in `completedCharacters`. It also recovers unambiguous lesson visits from unrated recognition cards with no due date or with a `seen` timestamp earlier than `due`. A rating alone or an immediately queued card provides insufficient evidence of a lesson visit. Opening any missing lesson adds it to the learned count. Existing schedules and practice history remain intact.

Backups without `completedCharacters` keep their views and schedules. All lessons remain pending because these backups lack explicit completion records.

Each ID in `completedCharacters` must appear in `viewedCharacters` and have a scheduled recognition card. Each ID in `viewedCharacters` must have a recognition card. Each ID in `removedCharacters` must have a scheduled character skill. Earlier backups without `removedCharacters` load with no exclusions.

When loading older v1 profiles, exports or recovery copies, the app validates and discards the daily targets (`goal` and `minutes`). It keeps the saved character goal or uses 3,500 for legacy profiles that predate it.

Outside the guided course, only recognition is scheduled for common-list IDs. Inline tone practice leaves the schedule unchanged. Older app versions cannot read the extended profile.

Imports and exports preserve existing `listening` cards and their review history. These cards from the retired sentence listening exercises stay out of review sessions.

The file picker rejects files larger than 8 MiB before reading them. The importer independently checks the UTF-8 size, schema, known entity IDs, skill types and dates. This limit bounds the input to the JSON parser. An accepted file must also fit in the [browser's available storage](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria#web_storage), including space for recovery. The importer replays attempts to check the snapshot against the scheduling rules before replacing anything. Future algorithm or ID changes require a migration that understands the v1 data and rules.

A reset or import from settings writes the current snapshot to `mandarin.progress.v1.backup` before writing its replacement. If the main write fails, the app attempts to reinstate the prior recovery slot. The interface changes to the new profile only after a successful write. A successful reset or import replaces the previous backup. **Restore previous data** reads and validates this slot before restoring it.

If the primary data cannot be decoded at startup, the loader attempts to preserve it under `mandarin.progress.v1.unreadable` and read the recovery slot. If recovery also fails, the app opens a blank profile. If the original could not be copied, automatic saves stay blocked to protect it.

**Erase progress and backups** asks for explicit confirmation and removes the main profile and both recovery keys. Saving the resulting blank profile leaves those keys absent. Downloaded exports and the offline course cache remain. Exports contain readable history and settings, so store them privately. Anyone with access to this browser profile may be able to read its progress.

A failed automatic write returns false so the interface can warn the learner and allow export. Writes and deletion compare the stored profile against the last known version to catch stale tabs. [Web Storage has no guaranteed cross-tab lock](https://html.spec.whatwg.org/multipage/webstorage.html#the-localstorage-attribute), so simultaneous edits and interruption during a multi-key operation remain possible. Use one tab for study or recovery. After a conflict, export any unsaved changes and reload. Keep a private export before clearing site data or moving devices. Extensive histories and simultaneous edits would benefit from transactional storage such as IndexedDB.

Run `npx tsx --test src/engine/*.test.ts` from the project root to exercise scheduling, sequencing, persistence and error handling.
