import { readFileSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')

function noticesText() {
  const notices = [
    'react',
    'react-dom',
    'scheduler',
    'lucide-react',
    'pitchy',
    'fft.js',
    // Production includes the preload polyfill and module interop helpers.
    'vite',
    'rolldown',
    '@fontsource/ma-shan-zheng',
    '@fontsource-variable/dm-sans',
    '@fontsource-variable/newsreader',
  ].map((name) => {
    const dir = 'node_modules/' + name + '/'
    const { version } = JSON.parse(read(dir + 'package.json'))
    let notice
    if (name === 'fft.js') notice = read(dir + 'README.md').split('#### LICENSE')[1]
    else if (name === 'vite') {
      notice = read(dir + 'LICENSE.md').split('# Licenses of bundled dependencies')[0]
    } else if (name === 'rolldown') {
      notice = read(dir + 'LICENSE') + '\n' + read(dir + 'THIRD-PARTY-LICENSE')
    } else notice = read(dir + 'LICENSE')
    if (!notice) throw new Error('Missing license for ' + name)
    return name + ' ' + version + '\n' + notice
  })
  return notices.join('\n') + '\nNoto Sans CJK SC\n' + read('public/fonts/NOTO-LICENSE.txt')
}

export const disclosures = {
  'LICENSE.txt': () => read('LICENSE'),
  'provenance.json': () => read('src/data/provenance.json'),
  'character-facts-provenance.json': () => read('src/data/character-facts-provenance.json'),
  'spanish-provenance.json': () => read('src/data/spanish-provenance.json'),
  'UNICODE-LICENSE.txt': () => read('src/data/UNICODE-LICENSE.txt'),
  'notices.txt': noticesText,
}
