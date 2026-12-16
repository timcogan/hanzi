# Pronunciation, recordings and pitch practice

Every starter reading, word and sentence has bundled audio. Pressing the speaker plays an MP3 from this site. The label identifies the source. For compact buttons, a TTS badge marks synthesized clips. Tone and word identification exercises hide the answer from the playback button’s accessible label. Learners can play sentences alongside the text in lessons.

The [lookup table](../src/audio/library.ts) distinguishes alternate readings by pinyin and maps traditional forms to the selected recordings. A missing or failed clip shows a message. For future entries without a bundled clip, device speech is labeled separately and requires an installed local Mandarin voice. No remote voice service is requested.

The primary reading has a native sample for 3,483 study characters. For the other 17, the lesson offers a labeled synthetic example with aligned pinyin. These include 16 neutral readings and yō in 哎哟. Secondary readings and complete dictionary words can lack a clip. Tapping a character in a word reveals its isolated syllable control where available. The clip cannot demonstrate all the tone changes in connected speech.

## Attribution and review

**Native recordings.** [Audio-CMN](https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. The [recording manifest](../public/audio/manifest.json) identifies 1,592 isolated syllables by numbered pinyin and 16 words or particles by Chinese spelling. Filenames omit the original prefix.

The [native index](../src/audio/nativeIndex.json) maps each marked syllable to one recording shared across characters. For example, 电 and 店 share diàn. The source spells ü with `v` and uses `jv4` for jù. The index keeps lù and lǜ distinct. It covers 3,960 of the 3,961 readings marked with a lexical tone in the 3,500-character dictionary. The source lacks yō (哟). Neutral readings and the unmarked interjection hng are outside this index.

For 1,590 syllables we removed six optional ID3 fields for speaker demographics and location. The remaining tags, notices and MPEG audio frames are unchanged. For those files, `sourceSha256` identifies the upstream file and `sha256` identifies the distributed copy. The build rejects those six tags and mismatched checksums. Check both audio and metadata when importing a new recording.

- Chen Wang recorded the syllable series. Its embedded SWAC metadata credits © 2013 Wang Chen, Lopez Hugo, Vion Nicolas under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- The [upstream repairs by tofutim](https://github.com/hugolpz/audio-cmn/commit/0a3e44a670644600dd2ba91de1d1f993a00ffcdd) removed clicks from `peng3.mp3` and `zang3.mp3`. These two clips lack SWAC tags. Their filenames match the upstream syllable list and their bytes are preserved.
- Yue Tan recorded the original Shtooka words. Preserve the © 2009 Yue Tan [CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/) notice. [An archived sample with source metadata](https://commons.wikimedia.org/wiki/File:Zh-z%C7%92ngsu%C3%A0n.oga) documents the collection.
- Retain both the collection credit and underlying notices with redistributed files. Carry the applicable attribution and share-alike terms into adaptations.

**Synthetic examples.** The [synthetic manifest](../public/audio/synthetic.json) lists 3,404 clips, including 35 guided sentences, five additional words and 3,364 examples for dictionary characters. Entries that share the same spoken text can share a clip. It records the spoken pinyin inputs, model revision, settings and checksums. Mandarin contributors license their rights in these examples under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) to the extent those rights exist. We used [Piper Chaowen medium](https://huggingface.co/rhasspy/piper-voices/tree/8906ee338f2b6ae9049217f711d93875525f4eb6/zh/zh_CN/chaowen/medium) for local synthesis. The site distributes only output MP3s.

- The model card identifies [Nabu Casa Voice Datasets, zh_CN/chaowen](https://github.com/OHF-Voice/voice-datasets), [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- Its base uses reader Cori Samuel from [Hi-Fi Multi-Speaker English TTS Dataset](https://www.openslr.org/109), NVIDIA Corporation, Evelina Bakhturina, Vitaly Lavrukhin, Boris Ginsburg and Yang Zhang, 2021, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [Piper training chain](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md) and [licensing limits for generated speech](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md).

**Pending review.** The examples and audio alignments are drafts. Automated tests check file integrity, reading keys, syllable alignment and coverage of both scripts. They cannot verify a speaker's exact reading, naturalness, stress or prosody. A fluent reviewer should listen to the entire clip against the marked text, check neutral tones and transitions, then record the reviewer, date and reviewed checksum. A new render needs fresh review. Dictionary pinyin can differ from speech. For example, 你好 has dictionary tones 3 and 3, while the synthesis input uses 2 and 3.

## Offline playback

The 5,012 MP3s total about 50 MB. To reduce the number of requests, the [static build](../scripts/site.mjs) also writes 79 files under `/audio/pack-*.bin`. Each file contains up to 64 MP3s in filename order, with no transcoding or extra padding. The [synthetic audio index](../src/audio/syntheticIndex.json) pairs each text with its marked lexical pinyin. For texts with multiple readings, each reading points to a separate file. For example, 精神 uses distinct recordings for *jīng shén* and *jīng shen*. The player requires a matching reading for these texts, even when pinyin is hidden. Individual URLs remain available for browsers without an active service worker.

The [service worker](../scripts/sw.js) caches the packs with SHA-384 integrity checks and skips the individual MP3s during installation. Both the pack hashes and the filename and size index affect the cache revision. For playback the worker extracts the requested clip from its pack, then applies any single byte range within that clip. Grouping the files reduces request overhead. Later updates can reuse unchanged packs when they remain in the HTTP cache. A complete offline installation still downloads the full audio library.

## Offline maintenance

Normal app builds use the checked-in assets. To restore a native recording, take the file from a trusted copy of this project and check its SHA-256 against `sha256` in the [native manifest](../public/audio/manifest.json).

To verify the isolated syllables, download the [pinned Audio-CMN ZIP](https://codeload.github.com/hugolpz/audio-cmn/zip/3b48e380c5eb5d23c1d3d815d52c182a812c81c8) outside the repository. The [offline importer](../scripts/import-native-syllables.py) needs Python 3.10 or newer. It verifies the selected source files against a combined SHA-256 digest and checks reading keys against the upstream syllable list. Add `--write` to restore missing syllables and regenerate the two JSON indexes. The importer refuses to replace an existing MP3 with different bytes.

```sh
python3 scripts/import-native-syllables.py /path/to/audio-cmn.zip
```

For the 16 word and particle clips use the pinned repository revision and each `source` path directly. The upstream bytes match `sha256`. Keep source archives outside `public/`. The [public file check](../scripts/public-files.mjs) rejects recordings with private speaker tags or a mismatched final `sha256`.

To regenerate synthetic examples, work in an isolated Python environment with NumPy, ONNX Runtime 1.32.0 and FFmpeg on the path. Download the pinned voice's `zh_CN-chaowen-medium.onnx` and accompanying `.onnx.json` as `chaowen.onnx` and `config.json` in a separate directory. The [optional helper](../src/audio/render.py) verifies both hashes, restricts destinations to the expected generated MP3 names in `public/audio`, rewrites all synthetic MP3s and updates the synthetic manifest. Use `--missing-only` to preserve existing clips. Run it only with a trusted checkout and toolchain. Inference is stochastic. Save any existing reviewed renders before running it.

```sh
python3 src/audio/render.py /path/to/voice --missing-only
./node_modules/.bin/tsx scripts/generate-audio-index.ts
npm test
```

For a second reading, preserve the original URL and append the new spoken syllables to the additional filename, as in `tts-精神-jing1-shen5.mp3`. Give each clip a unique ID. The `repeatForContext` flag on *huá la* prompts the voice to say the word twice. The helper checks for a quiet gap and keeps only the first utterance. Check each new render by ear before marking it as reviewed.

Rebuild the index whenever readings or prompts change. The [generator](../scripts/generate-audio-index.ts) checks all examples in the lessons and review cards. It accepts contextual third-tone changes and the changes for 一 and 不, and rejects any prompt that matches zero or multiple readings. Tests compare the checked-in index with the generated data.

## Tone practice on character pages

Select a character in **Explore** and open **Tone practice** beneath a reading. For each of the four lexical tones, you can record one syllable, replay it and compare your pitch curve with the teaching template. Reference playback uses a bundled native recording matching the syllable and tone. Readings without a matching recording still offer the template and recording controls. The app never asks a speech engine to guess the reading.

Neutral tone depends on the preceding syllable. Its panel gives guidance without pitch grading. For 吗 (ma), listen for the final syllable of 你好吗？ in the labeled synthetic example.

## Experimental tone studio

For supported syllables, **Compare all four tones** opens the studio. It provides sound contrasts and a tone identification quiz for 398 syllable bases across four tones. These contrasts are listening drills. Some tone combinations have no common word. Consult [the University of Hawaiʻi pinyin overview](https://laulima.hawaii.edu/access/content/group/613e6b40-7843-4d5c-94ca-41a9e0831b95/CBasic1/u1/u1_p1.html), [MIT's guide](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/01af9a25b804b7d58a26fa580691df4f_MITRES_21G_003S11_pinyin.pdf) and [Yin Binyong on dates](https://pinyin.info/readings/yin_binyong/o1_common_nouns.pdf).

## Recording and pitch analysis

The microphone requires a secure context such as HTTPS or localhost. Only the record button requests audio access. Without permission or compatible browser APIs, listening remains available. A [permission prompt](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) can remain open after app cancellation. If permission arrives after cancellation, navigation or [hiding the tab](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event), the app [stops the returned tracks](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/stop) without starting the recorder. Site permissions are managed separately in the browser.

Active recording stops on manual stop, tab hiding or a timer set to three seconds. Browser scheduling can delay the timer. Empty recordings and attempts over 2 MiB or five elapsed seconds are discarded before decoding or replay. Playback uses a temporary blob URL and requests that the browser disable remote playback. Use **Discard recording** to clear the attempt and its pitch trace. Discarding, replacing, changing syllable or leaving practice releases the player and [revokes the URL](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static). The app does not upload recordings, persist them to learner history or include them in exports. A user-saved copy outside the app is separate.

[Pitchy](https://github.com/ianprime0509/pitchy) 4.1.0 (MIT, with fft.js under MIT) provides a clarity estimate with each frequency estimate using the McLeod pitch method. It works directly on floating-point PCM. [Pitchfinder](https://github.com/peterkhayes/pitchfinder) also offers useful detectors, with a different license and return interface. [ToneMirror](https://github.com/antonsoo/tonemirror) illustrates alignment against actual recordings, while [Shengpuer](https://github.com/seifip/shengpuer) explores spectrograms. Neither project's code or assets are bundled.

The [analyzer](../src/audio/pitch.ts) uses Web Audio to decode microphone data, 36 ms windows and 12 ms steps. It rejects silence, clipping, low clarity, out-of-range pitches, insufficient voiced frames and implausible jumps. Short gaps remain visible. Median-filtered pitch is converted to semitones and centered on the attempt's median. The display aligns that median with an idealized template, retains pitch movement on a fixed scale and normalizes voiced duration horizontally. The dashed curve is an instructional sketch, independent of the native recording.

Feedback only describes the relative shape of a sustained isolated syllable. It cannot judge absolute register, vowel identity, articulation, meaning or contextual accuracy. Quick tones, natural creaky voice, unusual vocal ranges, noise and competing voices can produce missing or misleading traces. Do not use these heuristics to grade pronunciation or schedule reviews. Contextual tone analysis remains future work.
