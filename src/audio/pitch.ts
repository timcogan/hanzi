import { PitchDetector } from 'pitchy'

export type LexicalTone = 1 | 2 | 3 | 4
export type Feedback = 'unclear' | 'similar' | 'steady' | 'rise' | 'fall' | 'dip' | 'flat' | 'uneven'
export type Contour = (number | null)[]

// Stylized semitone offsets for a sustained syllable, never measured speaker data.
export function template(tone: LexicalTone, t: number) {
  switch (tone) {
    case 1:
      return 4
    case 2:
      return -1 + 6 * t ** 1.6
    case 3:
      return -5 + (t < 0.52 ? 4 * (1 - t / 0.52) ** 2 : 7 * ((t - 0.52) / 0.48) ** 2)
    case 4:
      return 5 - 10 * t ** 1.3
  }
}

const voiced = (hz: number | null): hz is number => hz !== null
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]

// Ignore isolated spurious frames. Keep gaps where there is no reliable F0.
function clean(track: Contour): Contour {
  const smooth = track.map((v, i) => {
    if (v === null) return null
    const near = track.slice(Math.max(0, i - 2), i + 3).filter(voiced)
    if (near.length < 3 || Math.abs(v - median(near)) > 5) return null
    return median(near)
  })
  const start = smooth.findIndex(voiced)
  const end = smooth.findLastIndex(voiced)
  return smooth.slice(start, end + 1)
}

export function measure(samples: Float32Array, rate: number): Contour {
  if (!Number.isFinite(rate) || rate < 8000 || rate > 192000) return []
  if (!samples.length || samples.length > rate * 5) return []
  const size = Math.round(rate * 0.036)
  const hop = Math.round(rate * 0.012)
  const detector = PitchDetector.forFloat32Array(size)
  detector.clarityThreshold = 0.8
  const volumes = []
  for (let i = 0; i + size <= samples.length; i += hop) {
    let energy = 0
    let clipped = 0
    for (let j = i; j < i + size; j++) {
      energy += samples[j] ** 2
      if (Math.abs(samples[j]) >= 0.99) clipped++
    }
    if (clipped > size * 0.1 || !Number.isFinite(energy)) return []
    volumes.push(Math.sqrt(energy / size))
  }
  const floor = Math.max(0.004, Math.max(...volumes) * 0.05)
  const track = clean(
    volumes.map((rms, i) => {
      if (rms < floor) return null
      const frame = samples.subarray(i * hop, i * hop + size)
      const [hz, clarity] = detector.findPitch(frame, rate)
      return hz >= 65 && hz <= 500 && clarity > 0.72 ? 12 * Math.log2(hz) : null
    }),
  )
  const values = track.filter(voiced)
  // Discard split, short, noisy or implausibly jumpy speech, including octave shifts.
  if (
    values.length < 12 ||
    values.length < track.length * 0.7 ||
    track.length > 130 ||
    values.some((v, i) => i > 0 && Math.abs(v - values[i - 1]) > 5)
  )
    return []
  const middle = median(values)
  return track.map((v) => (v === null ? null : v - middle))
}

export function compare(track: Contour, tone: LexicalTone): Feedback {
  const values = track.filter(voiced)
  if (values.length < 12) return 'unclear'
  const window = Math.ceil(0.2 * values.length)
  const start = median(values.slice(0, window))
  const end = median(values.slice(-window))
  const min = Math.min(...values)
  const max = Math.max(...values)
  const movement = values.reduce((sum, v, i) => (i === 0 ? 0 : sum + Math.abs(v - values[i - 1])), 0)
  if (movement > 2 * (max - min) + 5) return 'uneven'
  if (tone === 1) return max - min < 2.5 ? 'similar' : 'steady'
  if (max - min < 1.75) return 'flat'
  if (tone === 3) {
    const dip = values.indexOf(min) / values.length
    return start - min > 1.3 && end - min > 2 && dip > 0.14 && dip < 0.8 ? 'similar' : 'dip'
  }
  if (tone === 2) return end - start > 2 && start - min < 3 && max - end < 3 ? 'similar' : 'rise'
  return start - end > 3 && max - start < 3 && end - min < 3 ? 'similar' : 'fall'
}
