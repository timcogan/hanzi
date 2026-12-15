import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

// Vite copies public/ verbatim. Fail before copying any unexpected files,
// links, credentials or local progress exports into a public build.
export function checkPublicFiles(root = 'public') {
  const actual = new Set()
  function visit(folder) {
    for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
      const path = folder + entry.name
      if (entry.isDirectory()) visit(path + '/')
      else if (entry.isFile() && lstatSync(join(root, path)).nlink === 1) actual.add(path)
      else throw new Error('Only regular public files are allowed: ' + path)
    }
  }
  if (!lstatSync(root).isDirectory()) throw new Error('Expected a local public directory')
  visit('')

  function read(path) {
    if (!actual.has(path)) throw new Error('Missing public asset: ' + path)
    actual.delete(path)
    return readFileSync(join(root, path))
  }

  const manifest = (path) => JSON.parse(read(path).toString('utf8'))
  read('CNAME')
  read('fonts/NOTO-LICENSE.txt')
  read('fonts/MA-SHAN-ZHENG-LICENSE.txt')
  for (const item of manifest('assets.json').assets) {
    for (const path of item.paths) {
      if (!/^(?:art\/[\w-]+\.webp|fonts\/[\w-]+\.woff2|mandarin\.png)$/.test(path))
        throw new Error('Unexpected asset type: ' + path)
      read(path)
    }
  }
  const clips = [
    ...manifest('audio/manifest.json').recordings,
    ...manifest('audio/synthetic.json').clips,
  ]
  for (const { file, sha256 } of clips) {
    if (!/^[\p{Script=Han}a-z0-9。？！-]+\.mp3$/u.test(file)) throw new Error('Unexpected audio name')
    const bytes = read('audio/' + file)
    if (
      /SWAC_SPEAK_(BIRTH_YEAR|GENDER|LANG_COUNTRY|LANG_REGION|LIV_COUNTRY|LIV_TOWN)/.test(
        bytes.toString('latin1'),
      )
    )
      throw new Error('Unexpected speaker metadata: ' + file)
    if (createHash('sha256').update(bytes).digest('hex') !== sha256)
      throw new Error('Recording checksum mismatch: ' + file)
  }
  if (actual.size) throw new Error('Undeclared public file: ' + actual.values().next().value)
}
