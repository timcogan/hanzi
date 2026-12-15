import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compare, measure, template } from './pitch'

function syllable(pitch: (t: number) => number, rate = 16000) {
  let phase = 0
  const samples = new Float32Array(rate)
  for (let i = 0; i < 0.6 * rate; i++) {
    phase += (2 * Math.PI * pitch(i / (0.6 * rate))) / rate
    samples[rate / 4 + i] = Math.sin(phase) * 0.2 + Math.sin(phase * 2) * 0.1
  }
  return samples
}

test('rejects silence, background noise, octave jumps and truncated speech', () => {
  let seed = 97
  const noise = Float32Array.from(
    { length: 16000 },
    () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.2,
  )
  const clipped = syllable(() => 170).map((v) => Math.sign(v))
  for (const pcm of [
    noise,
    clipped,
    new Float32Array(16000),
    syllable((t) => (t > 0.5 ? 260 : 130)),
    syllable(() => 180).slice(0, 5500),
  ]) {
    assert.equal(compare(measure(pcm, 16000), 3), 'unclear')
  }
  assert.deepEqual(measure(noise, 0), [])
})

test('normalizes across vocal ranges while retaining contour and direction', () => {
  for (const tone of [1, 2, 3, 4] as const) {
    for (const base of [120, 235]) {
      const track = measure(
        syllable((t) => base * 2 ** (template(tone, t) / 12), 48000),
        48000,
      )
      assert.equal(compare(track, tone), 'similar')
      if (tone === 2) assert.equal(compare(track, 4), 'fall')
      if (tone === 4) assert.equal(compare(track, 2), 'rise')
      if (tone === 1) assert.equal(compare(track, 3), 'flat')
    }
  }
})
