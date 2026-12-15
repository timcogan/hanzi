import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { studyOrder } from '../src/data/commonIds'
import { assistantLinks, storyRange, parseStory, storyHash, storyPrompt, type Story } from '../src/story'

const example: Story = {
  ids: ['水', '木', '龙', '马'],
  length: 50,
  script: 'simplified',
  lang: 'es',
  topic: 'fiction',
}

test('the full dictionary needs only an all marker and retains all 3,500 entries in either script', () => {
  // A change to the ID set requires a new link version while preserving the v1–v3 alphabet.
  assert.equal(
    createHash('sha256')
      .update([...studyOrder].sort().join(''))
      .digest('hex'),
    '32957a42ad4bef8067056016c61886e022924765c31cc5aec551f9a73d858998',
  )
  const all = { ...example, ids: studyOrder }
  const hash = storyHash(all)
  assert.equal(hash, '#story=3.es.s.50.f.all')
  assert.equal(storyHash({ ...all, ids: [...studyOrder].reverse() }), hash)
  const shared = parseStory(hash)!
  assert.deepEqual(new Set(shared.ids), new Set(studyOrder))
  const message = storyPrompt(shared)
  assert(message.includes(studyOrder.join('')))
  const cleanUrls = ['https://chatgpt.com/', 'https://claude.ai/new', 'https://gemini.google.com/app']
  assert.deepEqual(
    assistantLinks(message).map((link) => link.url),
    cleanUrls,
  )
  const traditional = storyPrompt({ ...shared, script: 'traditional' })
  const forms = traditional.split('Mis hanzi\n')[1].split('\n')[0]
  assert.equal(new Set(forms).size, 3500)
  assert.deepEqual(
    assistantLinks(traditional).map((link) => link.url),
    cleanUrls,
  )
})

test('short, dense and mixed selections survive sharing at both encoding boundaries', () => {
  for (const count of [1, 3, 291, 292, 293, 1750, 3207, 3208, 3209, 3499, 3500]) {
    const ids = studyOrder.slice(0, count)
    const hash = storyHash({ ...example, ids, length: 1000 })
    assert(hash.length <= 610)
    if (count === 1 || count === 3499) assert(hash.length < 30)
    assert.deepEqual(parseStory(hash)?.ids, [...ids].sort())
    assert.equal(storyHash({ ...example, ids: [...ids].reverse(), length: 1000 }), hash)
    assert.equal(parseStory(hash.slice(0, -1)), null)
  }
  const alternate = [...studyOrder].sort().filter((_, i) => i % 2 === 0)
  const hash = storyHash({ ...example, ids: alternate })
  assert.deepEqual(parseStory(hash)?.ids, alternate)
  assert.equal(parseStory(hash.replace('.1750.', '.1749.')), null)
  assert.equal(parseStory(hash.slice(0, -1) + '_'), null)
})

test('links without a topic default to fiction and still identify the same characters', () => {
  const oldLink = '#story=1.es.traditional.120.1' + '0'.repeat(873) + '8'
  const restored = parseStory(oldLink)!
  assert.deepEqual(restored, {
    ids: ['一', '龟'],
    length: 120,
    script: 'traditional',
    lang: 'es',
    topic: 'fiction',
  })
  assert.deepEqual(parseStory(storyHash(restored)), restored)
  assert.deepEqual(parseStory('#story=2.en.t.170.1.AA'), {
    ids: ['一'],
    length: 170,
    script: 'traditional',
    lang: 'en',
    topic: 'fiction',
  })
  assert.deepEqual(parseStory('#story=2.es.s.50.all'), { ...example, ids: [...studyOrder].sort() })
  assert.equal(parseStory(oldLink.replace('.120.', '.170.')), null)
  assert.equal(parseStory(oldLink + '.'), null)
  assert.equal(parseStory('#story=1.en.simplified.50.' + '0'.repeat(875)), null)
})

test('each topic restores a localized prompt with the same learning material', () => {
  for (const lang of ['es', 'en'] as const) {
    for (const topic of ['fiction', 'daily', 'news'] as const) {
      const story = { ...example, lang, topic }
      const restored = parseStory(storyHash(story))!
      assert.equal(restored.topic, topic)
      const message = storyPrompt(restored)
      assert.equal(message, storyPrompt(story))
      assert.match(message, /木水马龙/)
      assert.match(message, /pinyin/)
      if (topic === 'fiction')
        assert.match(message, lang === 'es' ? /historia de ficción/ : /original short story/)
      if (topic === 'daily')
        assert.match(message, lang === 'es' ? /diálogo natural/ : /natural dialogue/)
      if (topic === 'news') {
        assert.match(
          message,
          lang === 'es'
            ? /publicada hoy.*Verifica.*pídeme el artículo.*enlace a la fuente/s
            : /published today.*Verify.*ask me for the article.*link to the source/s,
        )
        assert.match(
          message,
          lang === 'es'
            ? /Excluye mi lista de hanzi de las búsquedas/
            : /Keep my hanzi list out of searches/,
        )
      }
    }
  }
})

test('every story length, language and script survives sharing with a fixed message and allowed IDs', () => {
  for (const lang of ['es', 'en'] as const) {
    for (const script of ['traditional', 'simplified'] as const) {
      for (let length = storyRange.min; length <= storyRange.max; length += storyRange.step) {
        const story = { ...example, length, script, lang }
        const restored = parseStory(storyHash(story))!
        assert.deepEqual(restored, { ...story, ids: [...story.ids].sort() })
        const prompt = storyPrompt(story)
        assert.equal(storyPrompt(restored), prompt)
        assert(prompt.includes(String(length)))
        assert.match(prompt, lang === 'es' ? /traducción al español/ : /English translation/)
        assert.match(prompt, /pinyin/)
        assert(prompt.includes(script === 'traditional' ? '木水馬龍' : '木水马龙'))
        const links = assistantLinks(prompt)
        assert.deepEqual(
          links.map((l) => new URL(l.url).origin),
          ['https://chatgpt.com', 'https://claude.ai', 'https://gemini.google.com'],
        )
        for (const { name, url, prefill } of links) {
          assert.equal(prefill, name !== 'Gemini')
          assert.deepEqual([...new URL(url).searchParams], prefill ? [['q', prompt]] : [])
          assert(url.length <= 2000)
        }
      }
    }
  }
})

test('switch every assistant to clean URLs before either prefill link would exceed 2,000 characters', () => {
  const fits = 'a'.repeat(2000 - 'https://claude.ai/new?q='.length)
  assert.equal(assistantLinks(fits)[1].url.length, 2000)
  for (const text of [fits + 'a', '水'.repeat(220)]) {
    assert(assistantLinks(text).every(({ url, prefill }) => !prefill && !new URL(url).search))
  }
})

test('shared data cannot provide arbitrary instructions, destinations or partial selections', () => {
  const hash = storyHash(example)
  const untrusted = { ...example, ids: [...example.ids, '水', 'https://example.org', 'extra text'] }
  assert.equal(storyPrompt(untrusted), storyPrompt(example))
  assert.equal(storyHash(untrusted), hash)
  assert.equal(storyPrompt({ ...example, ids: [] }), '')
  assert.deepEqual(assistantLinks(''), [])
  for (const bad of [
    '#story=',
    hash.slice(0, -1),
    hash + '.extra',
    hash.replace('=3.', '=4.'),
    hash.replace('=3.', '=2.'),
    hash.replace('.f.', '.'),
    ...['', 'x', 'news', 'f.n', 'https://example.org'].map((code) =>
      hash.replace('.f.', '.' + code + '.'),
    ),
    '#story=3.es.s.50.n',
    hash.replace('.es.', '.fr.'),
    hash.replace('.s.', '.custom.'),
    ...['40', '51', '50.5', '1010', '050', '1e2', 'NaN'].map((size) =>
      hash.replace('.50.', '.' + size + '.'),
    ),
    hash.slice(0, -1) + '%',
    '#story=2.es.s.50.1.__',
    '#story=2.es.s.50.2.AAAA',
    '#story=2.es.s.50.2.ABAA',
    '#story=2.es.s.50.3499.',
    '#story=2.es.s.50.3500.AA',
    '#story=2.es.s.50.all.',
    hash + '0'.repeat(100000),
    storyHash({ ...example, ids: [] }),
  ])
    assert.equal(parseStory(bad), null)
})
