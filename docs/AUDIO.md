# Pronunciation, recordings and pitch practice

Every starter reading, word and sentence has bundled audio. Pressing the speaker plays an MP3 from this site. The label identifies the source. For compact buttons, a TTS badge marks synthesized clips. Tone and word identification exercises hide the answer from the playback button’s accessible label. Learners can play sentences alongside the text in lessons.

The [lookup table](../src/audio/library.ts) distinguishes alternate readings by pinyin and maps traditional forms to the selected recordings. A missing or failed clip shows a message. For future entries without a bundled clip, device speech is labeled separately and requires an installed local Mandarin voice. No remote voice service is requested.

## Attribution and review

**Native recordings.** [Audio-CMN](https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. The [recording manifest](../public/audio/manifest.json) identifies 180 individual syllables by numbered pinyin and 16 words or particles by Chinese spelling. Filenames omit the original prefix.

The syllables omit six optional ID3 fields for speaker demographics and location. The remaining tags, notices and MPEG audio frames are unchanged. For those files, `sourceSha256` identifies the upstream file and `sha256` identifies the distributed copy. The build rejects those six tags and mismatched checksums. Check both audio and metadata when importing a new recording.

- Chen Wang recorded the syllable series. Its embedded SWAC metadata credits © 2013 Wang Chen, Lopez Hugo, Vion Nicolas under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Yue Tan recorded the original Shtooka words. Preserve the © 2009 Yue Tan [CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/) notice. [An archived sample with source metadata](https://commons.wikimedia.org/wiki/File:Zh-z%C7%92ngsu%C3%A0n.oga) documents the collection.
- Retain both the collection credit and underlying notices with redistributed files. Carry the applicable attribution and share-alike terms into adaptations.

**Synthetic examples.** The [synthetic manifest](../public/audio/synthetic.json) lists 35 sentences and five additional words, their spoken pinyin inputs, source model revision, settings and checksums. Mandarin contributors license their rights in these examples under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) to the extent those rights exist. We used [Piper Chaowen medium](https://huggingface.co/rhasspy/piper-voices/tree/8906ee338f2b6ae9049217f711d93875525f4eb6/zh/zh_CN/chaowen/medium) for local synthesis. The site distributes only output MP3s.

- The model card identifies [Nabu Casa Voice Datasets, zh_CN/chaowen](https://github.com/OHF-Voice/voice-datasets), [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- Its base uses reader Cori Samuel from [Hi-Fi Multi-Speaker English TTS Dataset](https://www.openslr.org/109), NVIDIA Corporation, Evelina Bakhturina, Vitaly Lavrukhin, Boris Ginsburg and Yang Zhang, 2021, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [Piper training chain](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md) and [licensing limits for generated speech](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md).

**Pending review.** The introductory examples and audio alignments are drafts. Automated tests check file integrity, reading keys, syllable alignment and coverage of both scripts. They cannot verify a speaker's exact reading, naturalness, stress or prosody. A fluent reviewer should listen to the entire clip against the marked text, check neutral tones and transitions, then record the reviewer, date and reviewed checksum. A new render needs fresh review. Dictionary pinyin can differ from speech. For example, 你好 has dictionary tones 3 and 3, while the synthesis input uses 2 and 3.

## Offline maintenance

Normal app builds use the checked-in assets. To restore a native recording, take the file from a trusted copy of this project and check its SHA-256 against `sha256` in the [native manifest](../public/audio/manifest.json).

If you need the upstream file, use the pinned repository revision and `source` path. For the 16 word and particle clips, the upstream bytes match `sha256`. The 180 syllable clips have a separate `sourceSha256` for the upstream bytes. Keep these originals outside `public/`. The project removes six demographic and location tags while preserving audio frames and credit notices. The [public file check](../scripts/public-files.mjs) rejects recordings with these tags or a mismatched final `sha256`.

To regenerate synthetic examples, work in an isolated Python environment with NumPy, ONNX Runtime 1.32.0 and FFmpeg on the path. Download the pinned voice's `zh_CN-chaowen-medium.onnx` and accompanying `.onnx.json` as `chaowen.onnx` and `config.json` in a separate directory. The [optional helper](../src/audio/render.py) verifies both hashes, restricts destinations to the expected generated MP3 names in `public/audio`, rewrites all synthetic MP3s and updates the synthetic manifest. Run it only with a trusted checkout and toolchain. Inference is stochastic. Save any existing reviewed renders before running it.

```sh
python3 src/audio/render.py /path/to/voice
npm test
```

## Tone practice on character pages

Select a character in **Explore** and open **Tone practice** beneath a reading. For each of the four lexical tones, you can record one syllable, replay it and compare your pitch curve with the teaching template. Reference playback uses a bundled native recording matching the syllable and tone. Readings without a matching recording still offer the template and recording controls. The app never asks a speech engine to guess the reading.

Neutral tone depends on the preceding syllable. Its panel gives guidance without pitch grading. For 吗 (ma), listen for the final syllable of 你好吗？ in the labeled synthetic example.

## Experimental tone studio

For supported syllables, **Compare all four tones** opens the studio. It provides sound contrasts and a tone identification quiz for 45 syllables across four tones. Some combinations are rare. Consult [the University of Hawaiʻi pinyin overview](https://laulima.hawaii.edu/access/content/group/613e6b40-7843-4d5c-94ca-41a9e0831b95/CBasic1/u1/u1_p1.html), [MIT's guide](https://ocw.mit.edu/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/01af9a25b804b7d58a26fa580691df4f_MITRES_21G_003S11_pinyin.pdf) and [Yin Binyong on dates](https://pinyin.info/readings/yin_binyong/o1_common_nouns.pdf).

## Recording and pitch analysis

The microphone requires a secure context such as HTTPS or localhost. Only the record button requests audio access. Without permission or compatible browser APIs, listening remains available. A [permission prompt](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) can remain open after app cancellation. If permission arrives after cancellation, navigation or [hiding the tab](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event), the app [stops the returned tracks](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/stop) without starting the recorder. Site permissions are managed separately in the browser.

Active recording stops on manual stop, tab hiding or a timer set to three seconds. Browser scheduling can delay the timer. Empty recordings and attempts over 2 MiB or five elapsed seconds are discarded before decoding or replay. Playback uses a temporary blob URL and requests that the browser disable remote playback. Use **Discard recording** to clear the attempt and its pitch trace. Discarding, replacing, changing syllable or leaving practice releases the player and [revokes the URL](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static). The app does not upload recordings, persist them to learner history or include them in exports. A user-saved copy outside the app is separate.

[Pitchy](https://github.com/ianprime0509/pitchy) 4.1.0 (MIT, with fft.js under MIT) provides a clarity estimate with each frequency estimate using the McLeod pitch method. It works directly on floating-point PCM. [Pitchfinder](https://github.com/peterkhayes/pitchfinder) also offers useful detectors, with a different license and return interface. [ToneMirror](https://github.com/antonsoo/tonemirror) illustrates alignment against actual recordings, while [Shengpuer](https://github.com/seifip/shengpuer) explores spectrograms. Neither project's code or assets are bundled.

The [analyzer](../src/audio/pitch.ts) uses Web Audio to decode microphone data, 36 ms windows and 12 ms steps. It rejects silence, clipping, low clarity, out-of-range pitches, insufficient voiced frames and implausible jumps. Short gaps remain visible. Median-filtered pitch is converted to semitones and centered on the attempt's median. The display aligns that median with an idealized template, retains pitch movement on a fixed scale and normalizes voiced duration horizontally. The dashed curve is an instructional sketch, independent of the native recording.

Feedback only describes the relative shape of a sustained isolated syllable. It cannot judge absolute register, vowel identity, articulation, meaning or contextual accuracy. Quick tones, natural creaky voice, unusual vocal ranges, noise and competing voices can produce missing or misleading traces. Do not use these heuristics to grade pronunciation or schedule reviews. Contextual tone analysis remains future work.
