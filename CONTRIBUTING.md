# Contributing to Hanzi

Start with [local setup](README.md) and [tests](docs/TESTING.md). Keep changes small enough to review in both languages. Include the exact path through the interface, test results and remaining limitations with your contribution. For layout changes include a phone and a desktop capture. Do not attach real learner progress or microphone recordings to a bug report.

## Curriculum work

1. Identify the learning goal and prerequisite concepts. Prefer a small set of related examples that learners can explain. Preserve access to useful words out of order.
2. Use the [schema](docs/SCHEMA.md) and [curriculum guide](docs/CURRICULUM.md). Reuse IDs and never silently reassign an existing card. Add definitions and examples in English and Spanish. Keep lexical tones, surface changes and word boundaries explicit.
3. Record each source and its redistribution terms in the [provenance manifest](src/data/provenance.json). Cite the exact entry for a historical claim. A modern visual similarity is insufficient evidence for a historical function. Label invented cues as mnemonics.
4. Follow the [review procedure](docs/PROVENANCE.md) and [audio instructions](docs/AUDIO.md). Leave all AI-assisted or unreviewed additions in draft status. Flag uncertain facts or remove them. Do not publish new historical claims without evidence.
5. Update tests for references, readings and real examples. Check both scripts, accessible names, sound playback and the no-microphone path. Do not bundle remote assets without the necessary permission.

## Code work

Keep review math pure and deterministic under a supplied clock. Preserve offline operation, local exports, data migrations and privacy. Avoid third-party runtime requests. Add a regression test for each bug. Use the repository's Prettier settings for changed application files. The course data uses compact, readable rows. Run the full [verification sequence](docs/TESTING.md) before proposing a release.

Contributions should be available under the applicable licenses in [ATTRIBUTION.md](ATTRIBUTION.md). Identify any pre-existing material and its terms separately.
