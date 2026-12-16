import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

test('audio and image packs preserve URLs, bytes and integrity across cache revisions', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'hanzi-packs-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const files = JSON.parse(readFileSync('public/audio/manifest.json', 'utf8'))
    .recordings.slice(0, 65)
    .map((entry) => entry.file)
    .sort()

  function build(name, renameFirst = false) {
    const cwd = join(root, name)
    const dist = join(cwd, 'dist')
    mkdirSync(join(cwd, 'scripts'), { recursive: true })
    copyFileSync('scripts/sw.js', join(cwd, 'scripts/sw.js'))
    mkdirSync(join(dist, 'audio'), { recursive: true })
    mkdirSync(join(dist, 'art'))
    for (let i = 1; i <= 33; i++) {
      const file = 'path-' + String(i).padStart(3, '0') + '.webp'
      copyFileSync('public/art/' + file, join(dist, 'art', file))
    }
    mkdirSync(join(dist, 'assets'))
    writeFileSync(join(dist, 'assets/test.js'), '')
    writeFileSync(join(dist, 'assets/test.css'), '')
    writeFileSync(
      join(dist, 'index.html'),
      '<meta http-equiv="Content-Security-Policy"><script src="/assets/test.js"></script><link href="/assets/test.css">',
    )
    for (const file of files) {
      const target = renameFirst && file === files[0] ? '000.mp3' : file
      copyFileSync('public/audio/' + file, join(dist, 'audio', target))
    }
    execFileSync(process.execPath, [resolve('scripts/site.mjs')], { cwd })
    const script = readFileSync(join(dist, 'sw.js'), 'utf8')
    const value = (key) => JSON.parse(script.split('const ' + key + ' = ')[1].split('\n')[0])
    return {
      dist,
      version: value('version'),
      assets: new Map(value('assets')),
      packs: value('audioPacks'),
      pictures: value('artPacks'),
    }
  }

  const { dist, version, assets, packs, pictures } = build('original')
  assert.deepEqual(
    packs.map(([, group]) => group.length),
    [64, 1],
  )
  assert.deepEqual(
    packs.flatMap(([, group]) => group.map(([name]) => name + '.mp3')),
    files,
  )
  assert.deepEqual(
    pictures.map(([, group]) => group.length),
    [32, 1],
  )
  for (const [pack, group] of [...packs, ...pictures]) {
    const audio = pack.startsWith('/audio/')
    const directory = audio ? '/audio/' : '/art/'
    const bytes = readFileSync(join(dist, pack))
    const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 32)
    assert.equal(pack, directory + 'pack-' + digest + '.bin')
    assert.equal(assets.get(pack), 'sha384-' + createHash('sha384').update(bytes).digest('base64'))
    let offset = 0
    for (const [name, size] of group) {
      const path = directory + name + (audio ? '.mp3' : '.webp')
      assert.ok(!assets.has(path))
      assert.deepEqual(bytes.subarray(offset, offset + size), readFileSync(join(dist, path)))
      offset += size
    }
    assert.equal(offset, bytes.length)
  }
  // Moving a URL must invalidate the lookup table even if pack bytes don't change.
  const renamed = build('renamed', true)
  assert.deepEqual(renamed.assets, assets)
  assert.notEqual(renamed.version, version)
})
