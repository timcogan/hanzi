import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, linkSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkPublicFiles } from '../scripts/public-files.mjs'

test('publication rejects undeclared exports, links and mismatched audio', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'mandarin-public-'))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  cpSync('public', folder, { recursive: true })
  checkPublicFiles(folder)
  const file = join(folder, 'private-progress.json')
  writeFileSync(file, '{}')
  assert.throws(() => checkPublicFiles(folder), /Undeclared public file/)
  unlinkSync(file)
  if (process.platform !== 'win32') {
    symlinkSync('assets.json', file)
    assert.throws(() => checkPublicFiles(folder), /Only regular public files/)
    unlinkSync(file)
    linkSync(join(folder, 'assets.json'), file)
    assert.throws(() => checkPublicFiles(folder), /Only regular public files/)
    unlinkSync(file)
  }
  writeFileSync(join(folder, 'audio', 'mu4.mp3'), 'SWAC_SPEAK_LIV_TOWN')
  assert.throws(() => checkPublicFiles(folder), /Unexpected speaker metadata/)
  writeFileSync(join(folder, 'audio', 'mu4.mp3'), 'incomplete')
  assert.throws(() => checkPublicFiles(folder), /checksum mismatch/)
})
