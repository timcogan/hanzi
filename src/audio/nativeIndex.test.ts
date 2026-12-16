import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { common } from '../data/common'
import { toneOf } from '../data/pinyin'
import native from '../../public/audio/manifest.json'
import index from './nativeIndex.json'

const entries = Object.entries(index)
const files = new Map(
  native.recordings.filter((r) => r.source.includes('/syllabs/')).map((r) => [r.file, r]),
)

test('each indexed tone points to the exact upstream reading with no private tags', () => {
  assert.equal(entries.length, files.size)
  assert.equal(new Set(Object.values(index)).size, files.size)
  const contrasts = new Map<string, Set<number>>()
  for (const [pinyin, file] of entries) {
    assert.equal(pinyin, pinyin.normalize('NFC'))
    const tone = toneOf(pinyin)
    assert.ok(tone && tone <= 4, pinyin)
    const base = pinyin
      .normalize('NFD')
      .replace(/[\u0300\u0301\u0304\u030c]/gu, '')
      .normalize('NFC')
    const tones = contrasts.get(base) ?? new Set<number>()
    tones.add(tone)
    contrasts.set(base, tones)
    const key = pinyin === 'jù' ? 'jv4' : base.replace('ü', 'v') + tone
    assert.equal(file, key + '.mp3')
    assert.equal(files.get(file)?.source, '64k/syllabs/cmn-' + file)
    const bytes = readFileSync('public/audio/' + file)
    assert.doesNotMatch(bytes.toString('latin1'), /SWAC_SPEAK_(BIRTH|GENDER|LANG_|LIV_)/)
    if (!native.upstreamRepairs.files.includes(file)) {
      assert.ok(bytes.includes('SWAC_TEXT\0' + key + '\0'), file)
      assert.ok(bytes.includes('SWAC_COLL_LICENSE\0CC-BY-SA-3.0\0'), file)
    }
  }
  assert.equal(contrasts.size, 398)
  for (const [base, tones] of contrasts) assert.deepEqual(tones, new Set([1, 2, 3, 4]), base)
})

test('native tones cover all dictionary lexical readings except the absent yo series', () => {
  const missing = new Set<string>()
  for (const { readings } of common) {
    for (const reading of readings) {
      const tone = toneOf(reading)
      if (tone && tone < 5 && !Object.hasOwn(index, reading)) missing.add(reading)
    }
  }
  assert.deepEqual([...missing], ['yō'])
  assert.equal(index['nǚ'], 'nv3.mp3')
  assert.equal(index['lǜ'], 'lv4.mp3')
  assert.equal(index['lù'], 'lu4.mp3')
  assert.equal(index['jù'], 'jv4.mp3')
  assert.equal(index['diàn'], 'dian4.mp3')
})
