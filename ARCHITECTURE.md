# Architecture

## Runtime

Hanzi uses the original [orange icon](public/mandarin.png). React and TypeScript provide a small typed UI on Vite. CSS handles layout, themes and reduced motion. The production artifact is a static directory. There is no runtime API, environment secret or server database.

[main.tsx](src/main.tsx) reads real browser paths and query parameters, using history and ordinary anchors for navigation. Links remain copyable. [site.mjs](scripts/site.mjs) emits a directory index for each route. [Cloudflare Workers Static Assets](wrangler.json) serves these files from the origin root, resolving `/review` to `dist/review/index.html` without adding a trailing slash. Missing files return 404. Cloudflare needs no application script or database.

The main navigation links to Learn (`/`) for the learning path, Review (`/review`) for flashcards, progress and practice, and Explore (`/hanzi`) to browse and search all 3,500 characters. Existing bookmarks to `/learn` and `/read` open Learn. Bookmarks to `/progress` open Review. Individual lessons keep their stable character links, such as `/learn?id=木`.

| Module | Responsibility |
| --- | --- |
| [data](src/data) | Versioned educational graph with independent IDs and source declarations |
| [graph.ts](src/graph.ts) | Script display, search, exercise generation and word order |
| [engine](src/engine) | Lesson views, scheduling, recommendations and snapshot validation |
| [audio](src/audio) | Source-aware playback, pitch detection, capture lifecycle and playback of a local attempt |
| [context.tsx](src/context.tsx) and [messages.ts](src/messages.ts) | Route and learner state, typography preferences, typed bilingual strings |
| [home.tsx](src/home.tsx) | Dashboard and numbered learning path |
| [study.tsx](src/study.tsx) | Explorer, lesson, vocabulary and grammar views |
| [common.tsx](src/common.tsx) | Combined search results, dictionary pages and recognition prompts |
| [CharacterReadings.tsx](src/audio/CharacterReadings.tsx) | Reading-specific tone practice shared by lessons and dictionary pages |
| [practice.tsx](src/practice.tsx) | Skill prompts, response checks and review sessions |
| [StoryForm.tsx](src/StoryForm.tsx) and [story.ts](src/story.ts) | Optional story prompt preview, sharing and decoding of character selections |
| [personal.tsx](src/personal.tsx) | Data controls, preferences and notices |

## Learning flow

A character references readings, component roles, words and example sentences. A word resolves to lesson characters or support glyphs. Its localized meaning and reading are explicit. Sentences refer to ordered tokens and grammar. A dialogue or passage orders sentence IDs. The [schema](docs/SCHEMA.md) describes how the build validates those links.

[commonIds.ts](src/data/commonIds.ts) starts with 37 characters chosen for visual recognition, component relationships and early conversations. It appends the remaining dictionary IDs in frequency order, keeping each character once. The numbered path, dictionary and new-character practice use this [shared sequence](docs/COMMON.md). Learn recommends the first character absent from `completedCharacters`. Review shows each selected character once per pass in learning order. The [context selector](src/data/contexts.ts) prefers the lesson’s first sentence, then a supporting example. Other cards load a separate local dictionary extract. The character shown in orange and the large glyph use the same position in the selected script. Revealing a definition, moving on and restarting the list leave ratings, retention and scheduling untouched.

Learn and Explore share the same range selector and 30-character page size. Search and filter changes reset the range to the first group of matches. The **Progress** disclosure in Review shows the learned count against a customizable character goal. Attempt history remains in the local snapshot for scheduling, export and validation. A self-assessment link appears when a review is due. The selected character list determines which character skills are eligible for review. Removing a character preserves its skill schedules and history. Retention determines priority among eligible due cards.

Opening a guided lesson or dictionary detail from Learn, Explore or **Go to Lesson** adds its character ID to `viewedCharacters` once. The lesson registers the view and the app saves the updated snapshot in layout effects before the browser paints the lesson. This keeps a quick reload or navigation from losing the visit. This list drives the learned count and Explore’s **Learned** and **New** filters. Search results, flashcard reveals, review selection and exercise ratings leave the list unchanged. Only **Done** records the ID in `completedCharacters`. It also adds the character to Review and opens the next unfinished lesson without a graded attempt.

[Dictionary lessons](src/common.tsx) combine forms, stroke counts, visual components and bilingual study glosses and illustrations by stable ID. [Lesson contexts](src/data/lessonContexts.ts) combine the pinned dictionary extract with local translations and build a reverse index over the resulting examples. A word’s pronunciation and translation stay together. Guided lessons present words through interactive sentence examples. The component breakdown lists shapes and meaning or pronunciation clues as text. Separate links lead to related character lessons. The word dictionary and exercise routes still support existing bookmarks. Exercise sessions freeze the question list while answers update the learner snapshot. A correct reconstruction or tone choice still allows self-assessment. Incorrect choices show the reference and explanation and schedule a retry when the learner continues. The answer evaluator accepts both positions of 今天 around 我 in the relevant examples. Open recall relies on honest self-rating. A learner may navigate away at any time. Completed ratings persist, while unfinished prompts stay in memory.

The [SM-2 adaptation](docs/REVIEW.md) schedules entity and skill pairs. A compound stays unfamiliar until the learner practices that word.

## Story links

Lessons and Review share a [dialog](src/PromptDialog.tsx) and the same preview, clipboard fallback and assistant shortcuts. Lesson prompts use predefined bilingual templates and the selected character, displayed form and readings. They exclude progress, microphone data and the page URL. Opening the dialog does not contact another origin. A user can explicitly open an external chat, which may receive the prompt in its URL, or copy it manually.

Review loads the [story form](src/StoryForm.tsx) on demand. The [prompt builder](src/story.ts) uses the viewed lesson IDs, language, script, target length and topic. The topic stays out of the learner’s saved settings. The slider starts at 50 Chinese characters and moves in steps of 10 up to 1,000. The prompt lists the selected characters in study order. Traditional mode follows the card display unless a conversion would merge two entries. It keeps 着 distinct from 著 and 借 distinct from 藉, and asks the assistant to choose traditional forms in context.

The fragment in `/review#story=3.es.s.170.n.all` requests a Spanish prompt for a 170-character news summary in simplified Chinese using the full dictionary. Version 3 stores the language (`en` or `es`), script (`s` or `t`), target length, topic (`f` for fiction, `d` for everyday life or `n` for today’s news) and selection. A partial selection uses a decimal count followed by a dot and data encoded with the URL-safe Base64 alphabet.

| Selected IDs | Selection data |
| --- | --- |
| 1–291 | Ascending indices of selected IDs, two digits per index, high digit first |
| 292–3,208 | 584 digits, each packing up to six IDs with the first in the low bit |
| 3,209–3,499 | Ascending indices of omitted IDs, two digits per index |
| 3,500 | The single marker `all` replaces both count and data |

Versions 1 and 2 default to fiction. Version 2 uses the same selection encoding as version 3. Version 1 links such as `/review#story=1.es.simplified.50.…` use 875 hexadecimal digits, four IDs per digit. All versions sort canonical IDs by code point so changes to lesson order leave links intact. The [compatibility test](tests/story.test.ts) pins all 3,500 IDs. Changing the set requires a new format version and preservation of the existing mapping.

The parser checks options, counts, data lengths, index order and unused bits. The receiving browser rebuilds the prompt from local templates without importing progress or accepting free text or destinations from the link. [Assistant shortcuts](docs/REVIEW.md#sharing-a-story-prompt) use the resulting plain text. Opening a shared link never triggers them.

## Local data and privacy

React owns one versioned snapshot. The local storage key remains `mandarin.progress.v1` so the name change preserves existing profiles on the same origin. Local storage is sufficient for this small curriculum, easy to inspect and works without an account. Snapshot writes check for conflicting changes in another tab. On a storage failure, the UI keeps the working state and warns the learner to export. Imports validate structure, IDs, values and a replay of the review history before replacing data. A reset or successful import retains one previous snapshot in local storage. An unreadable primary record is preserved separately when possible. See [recovery notes](docs/REVIEW.md). An export named `hanzi-YYYY-MM-DD.json` contains private study history. It has no audio.

The app records timestamps for encounters and ratings. Legacy study durations survive backup and restore. Hanzi no longer runs a study timer.

[Audio processing](docs/AUDIO.md) runs on device. The microphone opens only for a recording action. Tracks are released on stop, navigation and errors. Blob URLs are ephemeral. There is no speech recognition API, microphone upload or cloud scoring. Ordinary site files are public and the host may retain access logs.

## Languages and scripts

Each instructional field is a localized record. Shared interface strings live in the message catalog. Longer screen-specific strings use the same pair helper or local bilingual blocks. The language selector changes interface and explanations together. Simplified glyphs remain ID keys when traditional characters are displayed. Simplified component diagrams, radicals and stroke counts are identified as such where forms differ. Source quotations, grammar notes and memory cues may refer to simplified spelling.

Adding French requires a new locale in the types, translations for the catalog, screen copy, audio hints and course records, plus selector, storage and validator updates. The graph keeps these concerns separate from scheduling. The scheduler has no Mandarin-specific timing logic. Search, tones and word boundaries are deliberately language-specific.

## Build and growth

The [common-character list](docs/COMMON.md) has a small ID set for path positions, the character goal and storage checks. Vite splits the full dictionary into a separate module loaded for search, dictionary cards and recognition exercises. Both that module and the supplemental font are included in the offline cache. The main lesson graph stays separate, so a dictionary entry never implies a full lesson.

The [build guard](scripts/public-files.mjs) checks the public asset list and audio checksums. [Static packaging](scripts/site.mjs) pins the entry script and stylesheet and each offline resource with SHA-384 integrity metadata. The production HTML and [response headers](scripts/security.mjs) restrict resource origins. See [security assumptions and limitations](SECURITY.md).

Vite bundles the course with the application for this first edition. The [disclosures plugin](scripts/disclosures.mjs) serves attribution in development and emits notices into the static build. No font service or data vendor is contacted. [The browser service worker](scripts/sw.js) installs a content-hashed cache in small batches, including the illustration and audio libraries. The build hashes file contents, paths and worker logic. The offline manifest maps `/` to the SHA-384 digest of `dist/index.html`. Cloudflare redirects `/index.html` to `/` and installation rejects redirects. Cached navigation therefore uses `/` directly. The worker caches [hashed packs of MP3s](docs/AUDIO.md#offline-playback) and [WebP illustrations](docs/ILLUSTRATIONS.md#extended-watercolor-cards). Each pack contains up to 64 recordings or 32 pictures. Per-file offsets isolate the requested file before the worker serves a full response or a byte range with the original media type. Direct media URLs remain available before activation. The previous worker serves open tabs until they close. A failed installation leaves an active earlier cache intact. The initial visit and browser support determine offline availability.

Full snapshots and whole-course caching keep the MVP simple. If the course grows substantially, split the lexical index from lesson packs, let learners choose audio packs, and migrate the history into IndexedDB with explicit migrations and export compatibility. Rate estimates should be evaluated with consented study data before considering more complex algorithms. No cross-device synchronizer is currently present.
