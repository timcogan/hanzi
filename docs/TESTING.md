# Verification

Use Node 24 and run these commands at the repository root.

```sh
npm ci --ignore-scripts --no-audit
npm audit --audit-level=high
npm audit signatures
npm run validate
npm test
npm run build
./node_modules/.bin/playwright install --with-deps chromium webkit
npm run test:e2e
```

Installation and the npm audits contact package registries. The audit checks advisories and the separate signatures command verifies package signatures. The build runs the curriculum validator and TypeScript before Vite and static packaging. Playwright serves that build on loopback port 4173. Stop any preview already using the same port. On a machine with the necessary OS libraries, `./node_modules/.bin/playwright install chromium webkit` suffices. The tests use local fixtures.

| Check | Coverage |
| --- | --- |
| [Validator](../scripts/validate.ts) and [data tests](../tests/data.test.ts) | Unique IDs, bilingual values, references, stroke metadata, traditional forms, tones and spelling, lexical readings, grammar, source coverage, malformed data and example sequencing |
| [Graph tests](../tests/learning.test.ts) | Exercise identifiers, skill labels, bilingual lookup, script display, repeated words and alternate time positions |
| [Common list](../tests/common.test.ts) and [character goal](../tests/reading-goal.test.ts) | All 3,500 IDs, pinyin and variants, coverage of the course, distinct lesson views, previous profiles and a full-list round trip |
| [Character goal browser tests](../tests/reading-goal.spec.ts) | Localized milestones, adding dictionary items to reviews, a five-character session and a failed dictionary load |
| [Engine](../src/engine) | Learning order, review intervals, early practice, retention, lesson views, history replay, storage, import rejection and recovery |
| [Audio](../src/audio) | MP3 checksums, coverage for both scripts, prompt alignment, pitch direction, range normalization, silence, clipping, noise and octave jumps |
| [Explorer artwork](../tests/explorer-art.spec.ts) | Match the 30-character ranges to Learn, check the final 20 characters, reset after filtering, filter by component and progress, search traditional forms and open characters from their illustrations |
| [Flashcards](../tests/flashcards.spec.ts) | Toggle a definition, advance without revealing, restart the list, remove the current card, preserve schedules and check contextual forms in both scripts, Spanish translations and offline dictionary words |
| [Example coverage](../tests/review-examples.test.ts) and [word contexts](../tests/word-context.test.ts) | The 100 bilingual examples, pinned dictionary extract, glyph alignment and glosses |
| [Story links](../tests/story.test.ts) and [browser flows](../tests/story.spec.ts) | All 3,500 characters in both scripts, compact encoding boundaries, legacy links, malformed selections, slider and keyboard controls, assistant shortcuts, clipboard fallback, text download and a separate recipient profile |
| [App browser tests](../tests/app.spec.ts) | End-to-end session and due review, script and language switching, dark mode, unrestricted study, download and import, offline route and audio ranges, viewport width and axe checks |
| [Completion tests](../src/engine/complete.test.ts) and [review list browser tests](../tests/review-list.spec.ts) | Select and remove characters, undo removal, follow related character links, verify the static component list, mark a lesson Done without awarding a grade, resume after a reload and finish the last character |
| [Audio browser tests](../tests/audio.spec.ts) | Denied, late and unsupported microphone access, failed media loads, actual MediaRecorder and Web Audio analysis of an injected oscillator stream where supported, local replay and cleanup |
| [Privacy tests](../tests/privacy.spec.ts) | Production headers and meta policy, integrity attributes, traffic during a sample session, frame fallback, oversized imports and deletion of recovery copies |
| [Public file tests](../tests/public-files.test.mjs) | Rejection of unexpected files, symbolic links and changed audio bytes before packaging |
| [Disclosures](../tests/disclosures.test.mjs) | Distribution of local license notices |

The browser projects use Chromium desktop and WebKit with an iPhone 13 profile. The offline test shuts down a separate origin after its service worker takes control. Axe scans the Chromium pages for WCAG 2.0 and 2.1 A/AA rules. Automated tests cannot establish full accessibility, subjective pronunciation accuracy or physical device compatibility. Failed cases retain traces under `test-results/`. Run `npx playwright show-trace path/to/trace.zip` locally.

## Manual release checks

- Open **Review → Create a story with AI** with test data. Check that the prompt includes a viewed character outside Review and excludes a character only added with **+**. Try all three topics offline and check that the preview changes. Drag the slider and use the arrow keys to confirm 10-character steps between 50 and 1,000. Choose **Copy link**, go back online and open the link in a different browser profile. Activate **Skip to content** with the keyboard. Verify the same topic, selection and length appear, the URL stays intact and the recipient’s progress stays unchanged.
- Use `/review#story=3.es.s.170.n.all` to preview the news prompt with all 3,500 characters. Verify that the older `/review#story=2.es.s.170.all` opens with fiction selected. Change the requested length and check that the downloaded `hanzi.txt` matches the updated Spanish prompt. Test copying with clipboard permission denied and cancel the system share sheet if available. Browser tests intercept assistant actions to check which URLs contain the prompt without sending learner data.

- Study 我 by keyboard. Toggle pinyin and translation separately. Select 水 in 我喝水 and try **Grammar +** and **Grammar −** without leaving the page. Confirm the lesson and its examples have no **Grammar →**, **Rebuild →** or **Reading →** links. Open the bookmarks `/grammar` and `/practice?id=water&skill=construction` and reconstruct 我喝水。 Check focus visibility, Escape behavior and sensible reading order with a screen reader.
- Compare the numbered path on Learn with the common list in Explore. Check that the first six entries are 木, 火, 山, 水, 日 and 月 and that all 37 introductory entries have illustrations. Open 山 and check the example 这是火山。 Select 火山 and verify the word definition. Verify the transitions from 青 (30) to 言 (31) and from 睛 (37) to 的 (38).
- From a fresh profile, open 木 and check that one character counts as learned. Choose **Done** and confirm 火 opens as the second. Repeat on the dictionary card 女 and confirm 子 opens. Expect four learned characters and no graded attempts. Return to Learn and confirm 山 is next. Check that the only navigation at the top of a lesson takes you back. Confirm **Listo** works in Spanish.
- Select characters out of order, including one with several scheduled skills. In Review, check that each appears once in Learn order. Check that the large glyph matches the orange character in each example and that the example has no colored background or underline, including 發 in 發明 in traditional mode. Toggle **Show definition** and check pinyin, translation, meaning and available artwork. Try **Next character** without revealing the definition. Restart after the last character.
- Expand **Progress** and verify that browsing left the learned count, history and due dates unchanged. Edit the character goal and confirm the change in Settings. Check that the self-assessment link appears only when a review is due. Verify the Review tab has no due count and Progress shows the learned count against the goal without daily totals. Rate an answer and verify the export keeps the attempt while the history section stays hidden. Check that old bookmarks to `/learn` and `/progress` open Learn and Review respectively.
- Add the next character from Learn with +. Verify the recommendation stays the same. Reveal the definition in Review, choose **Go to Lesson** and confirm the count advances by one. Return with **Back to review** and check the same card is still revealed. Reopen it in Explore and check that the count stays the same. Remove it in Explore. Confirm Review lists only selected characters. Open its lesson and select a word. Verify that the character, word and grammar explanation have no **Add to review** buttons. Choose **Done** and check that only the character was added. Expand the character list in Review, remove it and choose **Undo**. Confirm it returns to the list. Check that the full path remains available in Learn. Choose Done on the last character and verify that it wraps to the first unseen character, or opens Review if all have been viewed.
- Rate a new character and its single-character word, such as 水. Confirm the character joins Review automatically. Remove it and verify its character skills leave scheduled self-assessments while the word keeps its schedule. Rate the character again through a bookmarked exercise, reload and check it stays excluded until explicitly restored.
- At 320, 390, 768 and 1280 CSS pixels, switch to Spanish, open a word in an example and expand **Gramática +**. In **Repasar → Progreso**, select **Editar meta de caracteres** and verify that no passage link appears. Open the old bookmark `/read?id=progression` and confirm it leads to **Aprender**. Check text wrapping, touch targets, zoom and contrast in both themes.
- Add an unopened character using +, then rate it in **Review → Progress**. Check that Explore still shows it as **New** and opening its lesson changes it to **Learned**. Reopen the traditional form and check the count stays the same.
- Open Explore and verify the full 3,500-character list is available before typing. Confirm that the stroke and component filters indicate limited coverage. Clear them and search for 电. Check that the diàn template works without reference audio. Check both readings of 大 and follow **Compare all four tones** to the quiz. For neutral 吗, play the sentence example and confirm there is no pitch grading.
- On physical Android and iOS devices, listen to native speech and labeled TTS. Try refusing recording permission, then make a short recording and confirm the microphone indicator turns off. Compare silence, quiet speech and different vocal ranges. Inspect the network panel for unexpected requests.
- Load the production preview and wait for worker activation. Disconnect, reload a direct lesson and play both kinds of audio. Test an update after closing the old tabs.
- Export progress with a removed character and check the filename `hanzi-YYYY-MM-DD.json`. Import it in a disposable profile, reset and restore. Verify the views, exclusion, ratings and intervals survive. Check that a legacy backup recovers [documented lesson visits](REVIEW.md#data-and-recovery), keeps older study durations and preserves the character goal. Export again after studying and verify the saved durations are unchanged. Check that a malformed import preserves the current data. Opening a character should leave the word schedule untouched.
- Follow the [editorial checklist](PROVENANCE.md) and optional [Unihan comparison](CURRICULUM.md). Record linguistic and physical-device checks separately from CI results.
