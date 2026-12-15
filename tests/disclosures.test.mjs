import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { disclosures } from '../scripts/disclosures.mjs'

test('the course attribution links to About on the published domain', () => {
  const host = readFileSync('public/CNAME', 'utf8').trim()
  const { sources } = JSON.parse(disclosures['provenance.json']())
  const course = sources.find((source) => source.id === 'mandarin')
  assert.equal(new URL(course.url).origin, 'https://' + host)
  assert.equal(course.url, 'https://' + host + '/about')
})

test('the public notices include client libraries, generated helpers and font licenses', () => {
  const notices = disclosures['notices.txt']()
  for (const name of [
    'react',
    'react-dom',
    'scheduler',
    'lucide-react',
    'pitchy',
    'fft.js',
    'vite',
    'rolldown',
    '@fontsource/ma-shan-zheng',
    '@fontsource-variable/dm-sans',
    '@fontsource-variable/newsreader',
  ]) {
    const pkg = JSON.parse(readFileSync('node_modules/' + name + '/package.json', 'utf8'))
    assert.ok(notices.includes(name + ' ' + pkg.version + '\n'), name)
  }
  for (const text of [
    'Vite contributors',
    'VoidZero Inc. & Contributors',
    'Evan Wallace',
    'Lucide Icons and Contributors',
    'Fedor Indutny',
    'Ian Johnson',
    'SIL OPEN FONT LICENSE',
    'Noto Sans CJK SC',
  ])
    assert.ok(notices.includes(text), text)
  assert.ok(disclosures['UNICODE-LICENSE.txt']().includes('UNICODE LICENSE V3'))
})
