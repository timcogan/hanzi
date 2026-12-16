import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { reviewExamples } from '../data/reviewExamples'
import { studyOrder } from '../data/commonIds'
import { lessonExamples } from '../data/lessonContexts'
import syntheticIndex from './syntheticIndex.json'
import { characters, support, words, sentences } from '../data'
import { audioSource, clipFor, hasAudio, hasRecording, syllables } from './library'
import native from '../../public/audio/manifest.json'
import synthetic from '../../public/audio/synthetic.json'

test('every clip has a unique manifest record and matches its pinned MP3 bytes', () => {
  assert.equal(syntheticIndex, synthetic.clips.map((c) => c.text).join(' '))
  const clips = [...native.recordings, ...synthetic.clips]
  assert.equal(new Set(clips.map((c) => c.id)).size, clips.length)
  assert.deepEqual(
    clips.map((c) => c.file).sort(),
    readdirSync('public/audio')
      .filter((f) => f.endsWith('.mp3'))
      .sort(),
  )
  for (const clip of clips) {
    const file = readFileSync('public/audio/' + clip.file)
    assert.ok(file.length > 1500)
    assert.equal(createHash('sha256').update(file).digest('hex'), clip.sha256, clip.id)
  }
})

test('the syllables retain credits and license tags after metadata cleanup', () => {
  const clips = native.recordings.filter((c) => c.source.includes('/syllabs/'))
  assert.equal(clips.length, syllables.length)
  assert.equal(new Set(syllables.map((s) => s.file)).size, 1592)
  assert.deepEqual(
    clips
      .filter((c) => !c.sourceSha256)
      .map((c) => c.file)
      .sort(),
    native.upstreamRepairs.files,
  )
  for (const clip of clips) {
    const bytes = readFileSync('public/audio/' + clip.file)
    if (native.upstreamRepairs.files.includes(clip.file)) continue
    assert.match(clip.sourceSha256!, /^[a-f0-9]{64}$/)
    for (const field of [
      'SWAC_COLL_AUTHORS',
      'SWAC_COLL_LICENSE',
      'SWAC_COLL_COPYRIGHT',
      'SWAC_SPEAK_NAME',
    ]) {
      assert.ok(bytes.includes(field), clip.file + ' ' + field)
    }
  }
})

test('isolated tones, alternate readings, both scripts and all words resolve to bundled audio', () => {
  const clips = new Set(native.recordings.map((c) => c.file))
  for (const { pinyin, file } of syllables) {
    assert.ok(clips.has(file))
    assert.equal(clipFor(pinyin, pinyin)?.file, file)
  }
  for (const c of characters) {
    for (const { pinyin } of c.readings) {
      const clip = clipFor(c.id, pinyin)
      assert.ok(clip?.native && clips.has(clip.file), c.id)
      assert.deepEqual(clipFor(c.traditional, pinyin), clip)
    }
    assert.deepEqual(clipFor(c.id), clipFor(c.id, c.readings[0].pinyin))
  }
  assert.equal(clipFor('水')?.file, 'shui3.mp3')
  assert.equal(clipFor('好', 'hào')?.file, 'hao4.mp3')
  assert.equal(clipFor('大', 'dài')?.file, 'dai4.mp3')
  assert.equal(clipFor('嗎')?.file, '吗.mp3')
  for (const entry of [...support, ...words]) {
    const clip = clipFor(entry.id, entry.pinyin)
    assert.ok(clip, entry.id)
    assert.equal(clip.native, clips.has(clip.file))
    if (!clip.native) assert.ok(synthetic.clips.some((c) => c.file === clip.file && c.text === entry.id))
    assert.deepEqual(clipFor(entry.traditional), clip)
  }
})

test('synthetic prompts align with curriculum syllables, explicitly allowing spoken tone changes', () => {
  const plain = (s: string) =>
    s
      .replace(/[üǖǘǚǜ]/g, 'v')
      .normalize('NFD')
      .replace(/[\p{M}\d ]/gu, '')
  const clips = [
    ...sentences.map((s) => ({ id: s.words.join('') + s.punctuation, pinyin: s.pinyin })),
    ...Object.values(reviewExamples).map((e) => ({ id: e.simplified, pinyin: e.pinyin })),
    ...studyOrder
      .map((id) => lessonExamples(id)[0])
      .map((e) => ({ id: e.simplified, pinyin: e.pinyin })),
    ...words,
  ]
  for (const c of synthetic.clips) {
    const entry = clips.find((item) => item.id === c.text)
    assert.ok(entry, c.text)
    assert.equal(c.spoken.split(' ').length, c.text.replace(/[。？！]/g, '').length)
    assert.equal(plain(c.spoken), plain(entry.pinyin))
    assert.deepEqual(clipFor(entry.id, entry.pinyin), { native: false, file: c.file })
  }
  for (const sentence of sentences) {
    const text = sentence.words.join('') + sentence.punctuation
    assert.ok(
      synthetic.clips.some((c) => c.text === text),
      text,
    )
    assert.ok(hasAudio(text))
    assert.equal(hasRecording(text), false)
    assert.equal(audioSource('en', text), 'Synthetic voice')
    assert.equal(audioSource('es', text), 'Voz sintética')
  }
  assert.equal(hasAudio('不存在。'), false)
  assert.equal(audioSource('en', '不存在。'), 'Device synthesis')
})
