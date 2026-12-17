# Hanzi

Hanzi is a free, open-source Mandarin course for English and Spanish speakers. Start with simple characters like 木 (“tree”) and 火 (“fire”). Combine 火 and 山 (“mountain”) to read 火山 (“volcano”). Practice recognition, pronunciation and sentence construction separately. Lessons remain available in any order, with no account, daily cap or paid service.

## Run locally

Use Node.js 24 and npm. From the project root run

```sh
npm ci --ignore-scripts
npm run dev
```

Open the local URL printed by Vite. A secure context such as localhost or HTTPS enables microphone access where the browser supports it. To try the production offline cache, run

```sh
npm run build
npm run preview
```

Let the first online visit finish downloading the course. You can check service worker activation in browser developer tools. Each protocol, hostname and port has separate browser storage. Use **Settings → Export progress** before moving between origins or clearing browser data.

## Try a session

1. Open **Learn → Start lesson** or pick a card below the illustrated banner. The first six cards show 木, 火, 山, 水, 日 and 月. Open 木, listen to its reading and compare its shape with the tree in the banner. The first time you open a character lesson, it counts as learned.
2. Select a word inside an example to inspect its reading, characters and meaning. Hide pinyin and translation independently. Use **Grammar +** to show an explanation below the example and **Grammar −** to close it. Components appear only when a breakdown is available. The separate **Related characters** links open other lessons.
3. Choose **Done** (**Listo** in Spanish) at the bottom of a lesson or dictionary card. This adds the character to Review and opens the next unfinished lesson without recording a grade. If you leave before choosing **Done**, select **Continue lesson** on Learn to pick up where you left off.
4. Open **Review** to browse your [selected characters](docs/REVIEW.md#choosing-characters-to-review) in learning order. Read the character shown in orange in a sentence or word. Use **Show definition** to reveal the pinyin, translation, individual meaning, any illustration and a **Go to Lesson** link. Choose **Next character** whenever you’re ready, even if you skipped the definition. You can restart after the last card.
5. In **Review → Progress**, set your character goal or try an optional self-assessment when a review is due. The learned count tracks distinct lessons you opened. Browsing flashcards and rating exercises leave it unchanged.
6. Select **Explore** to browse the same ranges of 30 characters as **Learn**, search all 3,500 characters or filter by **Learned** or **New**. Open 大 and choose **Tone practice** under dà or dài to record a syllable and compare your pitch with a template. **Compare all four tones** opens the tone quiz and reference recordings for supported syllables.
7. Switch languages in the top bar. Settings include script, appearance, character goal, backup and recovery.

### Ask about a character

Open **Ask AI** from any lesson. Choose **Illustration** for an invented visual memory aid, **Grammar** for three sentences and a short exercise, or **Similar forms** to compare lookalikes. Check the preview and copy it or choose a chat service. The preview uses the current character, its forms and readings, the selected script, language and topic. It excludes your history and recordings. Preparing the prompt works offline. Opening an assistant shares the prompt as described below. Check its answers before relying on them.

### Make a story with your hanzi

In **Review → Create a story with AI**, choose **Fiction** (default), **Everyday life** or **Today’s news**. Move the slider to request about 50 to 1,000 Chinese characters. [Preview the prompt](docs/REVIEW.md#sharing-a-story-prompt) with every character you’ve studied, including those removed from review. **Copy prompt** works with any assistant. **Copy link** lets someone open the same selection in Hanzi.

Hanzi prepares the prompt locally, even offline. The news prompt asks the assistant to verify a report published today and cite its source. For short lists, the optional ChatGPT and Claude buttons include the prompt in the URL, which can appear in browser history. The Gemini button copies the prompt for you to paste. For long lists, all three buttons use copy and paste, and you can download the full prompt as `hanzi.txt`. Check generated stories and translations before studying them.

## Current scope

- [3,500 interactive lessons](docs/COMMON.md). The first 37 introduce 30 guided characters and seven useful components. The other entries follow frequency order where counts are available. Each of the 3,470 dictionary-based lessons includes one to three word or sentence examples.
- Each of the 3,500 characters has a distinct local [watercolor memory aid](docs/ILLUSTRATIONS.md). The artwork occupies about 41.8 MB including the wide banner.
- All 3,500 characters have pinyin, English and [Spanish glosses](docs/SPANISH.md), [stroke counts and radicals](docs/CHARACTER-FACTS.md). The explorer also searches traditional forms. Graphic breakdowns are available for 2,977 dictionary lessons in simplified script. The 30 guided lessons have additional teaching notes.
- Every character has a review example with English and Spanish translations. Many use words from [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict). Selecting a character in a dictionary example shows the reading for that position.
- 48 words, 15 grammar patterns and 35 segmented sentences. Bookmarks to the grammar and sentence exercises still work. Old reading bookmarks open **Learn**.
- [Local audio](docs/AUDIO.md) for every primary reading. Native speakers cover 3,483 characters through shared syllable and word recordings. The remaining 17 use labeled synthetic speech in context. The full library has 1,608 native and 3,404 synthetic recordings. All primary examples have audio. The initial offline cache contains about 96 MB of resources before HTTP compression.
- Independent skill schedules, local history, retention estimates, a searchable explorer and unlimited self-paced study.
- Experimental, device-local pitch feedback for isolated syllables. The dashed curve is a teaching template. Feedback concerns relative pitch motion only.

**Content status** — This is an AI-assisted educational draft. Selected metadata has been checked against Unihan and other references. Human linguistic and listening review remains open. Original memory aids and sourced historical notes have separate fields. No claim of course completion, fluency or pronunciation accuracy follows from a progress count.

The static build includes fonts, lessons, illustrations and audio. No application backend, analytics SDK, advertisement, cloud account, microphone upload or remote synthesis is used. The host still receives ordinary requests for public site files. Browser storage can be cleared or evicted. Keep a personal export.

## Hosting

[GitHub Actions](.github/workflows/deploy.yml) checks the app on pull requests and pushes to `main`. The [deployment guide](docs/DEPLOYMENT.md) explains how to publish `dist/` at `hanzi.cogan.dev` with Cloudflare Workers Builds or the optional GitHub Actions deployment job. Enable only one publisher.

After building, use `npm run preview:cloudflare` to test locally or `npm run check:cloudflare` to check the deployment bundle without uploading it. Neither command needs a Cloudflare account.

## Project guides

| Guide | Contents |
| --- | --- |
| [Architecture](ARCHITECTURE.md) | Stack, data flow, privacy and scaling |
| [Security](SECURITY.md) | Browser permissions, private exports, deletion, hosting controls and residual risks |
| [Curriculum](docs/CURRICULUM.md) and [schema](docs/SCHEMA.md) | Teaching sequence, external resources, data editing and validation |
| [Scheduling](docs/REVIEW.md) | Flashcards, learned count, SM-2 adaptation, storage and recovery |
| [Character goal](docs/COMMON.md) | Official list, dictionary coverage, limitations and reproduction |
| [Audio](docs/AUDIO.md) | Recording attribution, synthesis, pitch detection and limitations |
| [Provenance](docs/PROVENANCE.md) and [licenses](ATTRIBUTION.md) | Sources, usage rights, review status and notices |
| [Testing](docs/TESTING.md) and [deployment](docs/DEPLOYMENT.md) | Automated checks, manual verification and Cloudflare Workers Static Assets for hanzi.cogan.dev |
| [Contributing](CONTRIBUTING.md) and [roadmap](ROADMAP.md) | Contributions and outstanding work |

Application code is [MIT licensed](LICENSE). Educational materials use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) with separate notices for upstream data, audio, fonts and libraries. See [attribution](ATTRIBUTION.md) before redistributing.
