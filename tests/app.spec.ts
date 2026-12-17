import { test, expect, type Page } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { introductoryIds } from '../src/data/commonIds'
import { completeCharacter, exportProgress, importProgress, newProgress } from '../src/engine'
import { art } from '../src/graph'
import { AxeBuilder } from '@axe-core/playwright'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true })
async function fit(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBeLessThanOrEqual(1)
}
test('new learner goes from 我 to a cumulative sentence and a due review', async ({ page }) => {
  await page.goto('/')
  await page.locator('#path .tile').filter({ hasText: '我' }).click()
  await expect(page.getByText('I drink water.')).toBeVisible()
  await expect(page.getByRole('link', { name: /^(Grammar|Rebuild|Reading)$/ })).toHaveCount(0)
  const example = page.locator('.example').first()
  const grammar = example.getByRole('button', { name: /Grammar/ })
  await grammar.click()
  await expect(example.locator('.explain')).toHaveCount(0)
  await grammar.click()
  await expect(example.locator('.explain')).toContainText('Start with the person')
  await button(page, '水').first().click()
  await expect(page.locator('.word-detail')).toContainText('water')
  await expect(button(page, 'Add to review')).toHaveCount(0)
  await page.getByRole('checkbox', { name: 'Translation' }).uncheck()
  await expect(page.getByText('I drink water.')).toHaveCount(0)
  await page.getByRole('checkbox', { name: 'Translation' }).check()
  await expect(link(page, 'Practice')).toHaveCount(0)
  await expect(page.getByText('Extra practice')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Vocabulary' })).toHaveCount(0)
  // Older practice bookmarks continue to work independently of lesson navigation.
  await page.goto('/practice?id=我')
  for (const rating of ['Again', 'Good']) {
    await button(page, 'Show answer').click()
    await button(page, rating).click()
  }
  await button(page, '3').click()
  await button(page, 'Good').click()
  await button(page, 'Show answer').click()
  await button(page, 'Good').click()
  for (const token of ['喝', '我', '水'])
    await page.locator('.bank').getByRole('button', { name: token }).click()
  await button(page, 'Check').click()
  await expect(page.getByText(/Start with the person/)).toBeVisible()
  await button(page, 'Review in 10 min').click()
  await expect(page.getByText('Session complete')).toBeVisible()
  await link(page, 'Learn').last().click()
  await page.reload()
  await expect(page.locator('.reading-summary strong')).toHaveText('1 / 3,500')
  await expect(page.locator('.hero .brush')).toHaveText('木')
  await page.goto('/hanzi')
  await page.getByRole('searchbox').fill('qing3')
  await button(page, 'Add to review').first().click()
  await link(page, 'In review queue').click()
  await page.locator('.review-progress > summary').click()
  await link(page, 'Start self-assessment').click()
  await expect(page.locator('.challenge .brush')).toHaveText('请')
  await button(page, 'Show answer').click()
  await button(page, 'Good').click()
  await expect(page.getByText('Session complete')).toBeVisible()
})
test('mobile theme color follows the system and respects a saved appearance', async ({ page }) => {
  const appearance = page.getByLabel('Appearance')
  async function expectTheme(theme: 'dark' | 'light') {
    const hex = theme === 'dark' ? '#222824' : '#fffefa'
    const rgb = theme === 'dark' ? 'rgb(34, 40, 36)' : 'rgb(255, 254, 250)'
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
    await expect(page.locator('html')).toHaveCSS('background-color', rgb)
    await expect(page.locator('header')).toHaveCSS('background-color', rgb)
    await expect
      .poll(() =>
        page
          .locator('meta[name="theme-color"]')
          .evaluateAll((tags: HTMLMetaElement[]) =>
            tags.filter((tag) => matchMedia(tag.media).matches).map((tag) => tag.content),
          ),
      )
      .toEqual([hex])
  }
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/settings')
  await expect(appearance).toHaveValue('system')
  await expectTheme('dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expectTheme('light')
  await appearance.selectOption('dark')
  await expectTheme('dark')
  await page.reload()
  await expectTheme('dark')
  await appearance.selectOption('light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expectTheme('light')
  await appearance.selectOption('system')
  await expectTheme('dark')
})

test('localized self-paced learning, script, theme, examples and navigation on small screens', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  await expect(page.locator('nav .tab')).toHaveText(['Learn', 'Review', 'Explore'])
  await expect(page.getByText(/Daily goal|Characters retained/)).toHaveCount(0)
  await expect(page.locator('.reading-summary')).toContainText('Characters learned')
  await expect(page.getByRole('link', { name: /View progress/ })).toBeVisible()
  await expect(page.locator('.summary-stats, nav .count')).toHaveCount(0)
  await button(page, 'Language EN').click()
  await button(page, 'Español').click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Aprender', exact: true })).toBeVisible()
  await expect(page.locator('nav .tab')).toHaveText(['Aprender', 'Repasar', 'Explorar'])
  await expect(page.locator('nav .tab > span:visible')).toHaveCount(isMobile ? 0 : 3)
  const navGap = await page.locator('nav').evaluate((nav) => parseFloat(getComputedStyle(nav).gap))
  if (isMobile) expect(navGap).toBe(3)
  else expect(navGap).toBeGreaterThanOrEqual(28)
  await expect(link(page, 'Aprender').locator('svg.lucide-book-open')).toBeVisible()
  await expect(link(page, 'Explorar').locator('svg.lucide-search')).toBeVisible()
  await expect(page.locator('#path .tile')).toHaveCount(30)
  await expect(page.locator('.tools')).toHaveCount(0)
  await expect(page.locator('a[href="/tones"], a[href="/listen"]')).toHaveCount(0)
  await expect(page.locator('.reading-summary strong')).toHaveText('0 / 3.500')
  await expect(page.locator('.reading-summary')).toContainText('Caracteres aprendidos')
  await link(page, 'Ajustes').click()
  await expect(page.getByText(/Meta diaria|Minutos al día/)).toHaveCount(0)
  await page.getByRole('combobox', { name: 'Caracteres' }).selectOption('traditional')
  await expect(page).toHaveTitle('Hanzi · 漢字')
  await page.getByLabel('Apariencia').selectOption('dark')
  await link(page, 'Aprender').click()
  await link(page, 'Empezar lección').click()
  await expect(page.locator('main')).not.toContainText(
    /Vocabulario|Práctica adicional|Practicar|Componentes/,
  )
  await expect(page.getByRole('heading', { name: 'Ejemplos' })).toBeVisible()
  const word = page.locator('.segmented button').filter({ hasText: '木頭' }).first()
  await expect(word.locator('mark')).toHaveText('木')
  await expect(word).toHaveCSS('border-bottom-width', '0px')
  await word.click()
  await expect(word).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(word.locator('mark')).toHaveCSS('color', 'rgb(255, 167, 120)')
  await expect(word.locator('mark')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(page.locator('.word-detail')).toContainText('madera')
  await expect(button(page, 'Añadir al repaso')).toHaveCount(0)
  await expect(button(page, 'Listo')).toBeVisible()
  await expect(page.getByRole('link', { name: /^(Gramática|Reconstruir|Lectura)$/ })).toHaveCount(0)
  await link(page, 'Repasar').click()
  await page.locator('.review-progress > summary').click()
  await expect(link(page, 'Leer un texto')).toHaveCount(0)
  await expect(link(page, 'Explorar la lista')).toBeVisible()
  await page.goto('/learn?id=吗')
  await expect(page).toHaveTitle('Hanzi · 漢字')
  await expect(page.locator('.segmented').first()).toHaveText('你想喝水嗎？')
  await button(page, '水').first().click()
  await expect(page.locator('.word-detail')).toContainText('agua')
  await fit(page)
  const language = button(page, 'Idioma ES')
  await language.click()
  await button(page, 'English').focus()
  await page.keyboard.press('Escape')
  await expect(language).toHaveAttribute('aria-expanded', 'false')
  await expect(language).toBeFocused()
  await language.click()
  await page.locator('main h1').click({ position: { x: 10, y: 10 } })
  await expect(language).toHaveAttribute('aria-expanded', 'false')
  const explore = link(page, 'Explorar')
  await explore.click()
  await expect(explore).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('searchbox')).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('3.500 caracteres')
  await expect(page.getByText(/30 \/ 30/)).toHaveCount(0)
  const strokes = page.getByRole('combobox', { name: 'Trazos' })
  await strokes.selectOption('3')
  // In these senses, 才 (talent) and 千 (thousand) keep their three strokes,
  // while 干 (to do) is written 幹 in traditional Chinese.
  await expect(page.getByRole('status')).toHaveText('35 resultados')
  const glyphs = page.locator('.catalog .brush')
  for (const id of ['女', '才', '千']) await expect(glyphs.filter({ hasText: id })).toBeVisible()
  await expect(glyphs.filter({ hasText: /干|幹/ })).toHaveCount(0)
  await strokes.selectOption('13')
  await page.getByRole('combobox', { name: 'Componentes' }).selectOption('馬')
  await expect(page.locator('.catalog .brush')).toHaveText(['嗎', '媽', '馳', '馱', '馴'])
  await fit(page)
})
test('Learn hosts the illustrated learning path and old bookmarks open the merged views', async ({
  page,
}) => {
  await page.goto('/learn')
  await expect(page).toHaveURL('/')
  const tiles = page.locator('#path .tile')
  await expect(tiles).toHaveCount(30)
  const pictures = tiles.locator('img')
  await expect(pictures).toHaveCount(30)
  expect(
    new Set(await pictures.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('src')))).size,
  ).toBe(30)
  await expect
    .poll(() =>
      pictures.evaluateAll((nodes) => nodes.every((n) => (n as HTMLImageElement).naturalWidth > 0)),
    )
    .toBe(true)
  await expect(page.locator('.hero')).toHaveCSS('background-image', /tree\.webp/)
  await expect(page.locator('.hero .brush')).toHaveText('木')
  await expect(tiles.locator('.brush')).toHaveText(introductoryIds.slice(0, 30))
  await expect(tiles.last()).toContainText('青')
  await button(page, 'Next characters').click()
  await expect(tiles.first()).toContainText('31言')
  await expect
    .poll(() => page.locator('#path').evaluate((el) => el.getBoundingClientRect().top))
    .toBeLessThan(48)
  await expect(tiles.first().locator('img')).toHaveAttribute('src', /component-3.webp/)
  await expect(tiles.nth(8)).toContainText('completion particle')
  await expect(tiles.nth(16)).toContainText('adverbial marker')
  await tiles.first().click()
  await expect(page.locator('h1')).toContainText('Character 31')
  await expect(page.locator('.dictionary-detail img')).toBeVisible()
  await link(page, 'Learning path').click()
  await expect(page.getByLabel('Character range')).toHaveValue('2')
  await expect(tiles.first()).toBeInViewport()
  await expect(tiles.first().locator('.state')).toHaveAttribute('title', 'Learned')
  await page.getByLabel('Character range').selectOption('117')
  await expect(tiles).toHaveCount(20)
  await expect(tiles.last()).toContainText('3,500瓤')
  await expect(button(page, 'Next characters')).toBeDisabled()
  await fit(page)
  await page.goto('/progress')
  await expect(page).toHaveURL('/review')
  await expect(page.locator('.review-progress > summary')).toContainText('Progress')
  await page.locator('.review-progress > summary').click()
  await expect(page.locator('.reading-meter strong')).toHaveText('1 / 3,500')
  await expect(link(page, 'Read a passage')).toHaveCount(0)
  await expect(page.locator('.today-metrics, nav .count')).toHaveCount(0)
  await expect(page.getByText(/Today’s progress|Characters retained|Due reviews ·/)).toHaveCount(0)
  await expect(page.locator('nav a[aria-current]')).toHaveText('Review')
  await page.goto('/read?id=progression')
  await expect(page).toHaveURL('/')
  await expect(page.locator('nav a[aria-current]')).toHaveText('Learn')
  await expect(page.locator('.reading-summary strong')).toHaveText('1 / 3,500')
})

test('Learn shows the water illustration on both the banner and the 水 card', async ({ page }) => {
  await page.goto('/')
  await link(page, 'Start lesson').click()
  await button(page, 'Done').click()
  await button(page, 'Done').click()
  await expect(page.locator('h1')).toContainText('山')
  await button(page, 'Done').click()
  await expect(page.locator('h1')).toContainText('水')
  await link(page, 'Learn').click()

  const banner = page.locator('.hero')
  const water = page.locator('#path .tile').filter({ hasText: '水' })
  await expect(banner.locator('.brush')).toHaveText('水')
  await expect(banner).not.toHaveCSS('background-image', /tree\.webp/)
  await expect(banner.locator('img')).toBeVisible()
  await expect(banner.locator('img')).toHaveAttribute('src', art('水')!)
  await expect(water.locator('img')).toHaveAttribute('src', art('水')!)
})

test('after the introductory cards Learn picks up at the first unfinished dictionary character', async ({
  page,
}) => {
  let progress = newProgress()
  for (const id of introductoryIds) progress = completeCharacter(progress, id)
  await page.addInitScript((data) => {
    if (!localStorage.getItem('mandarin.progress.v1')) localStorage.setItem('mandarin.progress.v1', data)
  }, exportProgress(progress))
  await page.goto('/')
  await expect(page.locator('.hero .brush')).toHaveText('的')
  await expect(page.locator('.hero')).not.toHaveCSS('background-image', /tree\.webp/)
  await expect(page.locator('.hero img')).toHaveAttribute('src', art('的')!)
  await expect(page.getByLabel('Character range')).toHaveValue('2')
  await link(page, 'Study character').click()
  await expect(page.locator('.dictionary-detail .brush')).toHaveText('的')
  await expect(link(page, 'Practice')).toHaveCount(0)
  await page.goto('/')
  await expect(page.locator('.hero .brush')).toHaveText('的')
  await link(page, 'Continue lesson').click()
  await button(page, 'Done').click()
  await expect(page.locator('h1')).toContainText('Character 39')
  await page.goto('/')
  await expect(page.locator('.hero .brush')).toHaveText('了')
  await expect(page.locator('.hero .eyebrow')).toContainText('Character 39')
  await expect(page.locator('.reading-summary strong')).toHaveText('39 / 3,500')
  await expect(page.locator('#path .tile').nth(7).locator('.state')).toBeVisible()
})

test('export, destructive reset, invalid import, valid import and restore', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Add to review · 林').click()
  await page.locator('#path .tile').filter({ hasText: '林' }).click()
  await expect(link(page, 'In review queue')).toBeVisible()
  await link(page, 'Settings').click()
  await button(page, 'Edit character goal').click()
  await expect(page.getByLabel('Characters to learn')).toHaveValue('3500')
  await button(page, 'Cancel').click()
  const download = page.waitForEvent('download')
  await button(page, 'Export progress').click()
  const backup = await download
  expect(backup.suggestedFilename()).toMatch(/^hanzi-\d{4}-\d{2}-\d{2}\.json$/)
  const file = await backup.path()
  page.on('dialog', (d) => d.accept())
  await button(page, 'Reset all data').click()
  await expect(button(page, 'Restore previous data')).toBeVisible()
  await expect(page.locator('.reading-meter strong')).toHaveText('0 / 3,500')
  const upload = page.locator('input[type=file]')
  await upload.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(page.getByRole('status')).toContainText('Could not replace')
  await button(page, 'Restore previous data').click()
  await expect(page.locator('.reading-meter strong')).toHaveText('1 / 3,500')
  await button(page, 'Reset all data').click()
  await upload.setInputFiles(file)
  await page.reload()
  await expect(page.locator('.reading-meter strong')).toHaveText('1 / 3,500')
})
test('offline reload, deep links, MP3 byte ranges and labeled local speech', async ({ page }) => {
  // WebKit's network emulation can block the worker itself. Shut down the
  // origin for real, including keep-alive sockets, after worker installation.
  const server = await preview({
    preview: { port: 0, host: '127.0.0.1' },
    plugins: [
      {
        name: 'cloudflare-index-redirect',
        configurePreviewServer(server) {
          // A redirected request would fail the worker's strict installation policy.
          server.middlewares.use((req, res, next) => {
            if (req.url !== '/index.html') return next()
            res.writeHead(307, { Location: '/' })
            res.end()
          })
        },
      },
    ],
  })
  const address = server.httpServer.address()
  if (!address || typeof address === 'string') throw new Error('No preview server')
  const root = 'http://127.0.0.1:' + address.port
  try {
    await page.goto(root + '/')
    await page.waitForFunction(() => !!navigator.serviceWorker?.controller)
    const cached = await page.evaluate(async () => {
      const [version] = await caches.keys()
      const cache = await caches.open(version)
      const paths = (await cache.keys()).map((r) => new URL(r.url).pathname)
      return {
        root: (await cache.match('/'))?.status,
        redirect: paths.includes('/index.html'),
        individual: paths.some((path) => /\.(mp3|webp)$/.test(path)),
        packs: paths.filter((path) => path.startsWith('/audio/pack-')).length,
        pictures: paths.filter((path) => path.startsWith('/art/pack-')).length,
      }
    })
    expect(cached).toEqual({ root: 200, redirect: false, individual: false, packs: 79, pictures: 110 })
  } finally {
    if ('closeAllConnections' in server.httpServer) server.httpServer.closeAllConnections()
    await server.close()
  }
  await page.reload()
  await expect
    .poll(() =>
      page
        .locator('.tile img')
        .first()
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0)
  await page.goto(root + '/hanzi?common')
  await page.getByRole('searchbox').fill('电')
  await expect(page.locator('.common-entry .brush')).toHaveText('电')
  await expect(page.locator('.common-entry')).toContainText('diàn')
  // The server is shut down. Decode a previously unseen picture from the last new sheet.
  await page.goto(root + '/learn?id=沉')
  const picture = page.locator('.dictionary-detail img')
  await expect(picture).toHaveAttribute('src', art('沉')!)
  expect(
    await picture.evaluate(async (img: HTMLImageElement) => {
      await img.decode()
      return [img.naturalWidth, img.naturalHeight]
    }),
  ).toEqual([320, 320])
  await page.goto(root + '/learn?id=木')
  await expect(page.getByText('This is wood.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Play · 这是木头。 · Synthetic/ })).toBeVisible()
  for (const file of [
    'mu4.mp3',
    'dian4.mp3',
    'tts-这是木头。.mp3',
    'tts-精神-jing1-shen5.mp3',
    'tts-哗啦-hua2-la5.mp3',
  ]) {
    const bytes = readFileSync('public/audio/' + file)
    const clip = await page.evaluate(async (file) => {
      const url = '/audio/' + encodeURIComponent(file)
      const full = await fetch(url)
      const hash = await crypto.subtle.digest('SHA-256', await full.arrayBuffer())
      const range = (value: string) => fetch(url, { headers: { Range: 'bytes=' + value } })
      const start = await range('0-1')
      const end = await range('-6')
      const outside = await range('999999-')
      return {
        digest: [...new Uint8Array(hash)],
        type: full.headers.get('Content-Type'),
        start: [
          start.status,
          start.headers.get('Content-Range'),
          (await start.arrayBuffer()).byteLength,
        ],
        end: [...new Uint8Array(await end.arrayBuffer())],
        outside: [outside.status, outside.headers.get('Content-Range')],
      }
    }, file)
    expect(clip).toEqual({
      digest: [...createHash('sha256').update(bytes).digest()],
      type: 'audio/mpeg',
      start: [206, 'bytes 0-1/' + bytes.length, 2],
      end: [...bytes.subarray(-6)],
      outside: [416, 'bytes */' + bytes.length],
    })
  }
})
test('core pages fit the viewport and pass automated accessibility checks', async ({
  page,
  browserName,
}) => {
  test.setTimeout(90000)
  const failures: string[] = []
  page.on('pageerror', (e) => failures.push(e.message))
  for (const route of [
    '/',
    '/learn?id=木',
    '/learn?id=清',
    '/practice?id=木',
    '/tones',
    '/review#progress',
    '/review',
    '/settings',
    '/words',
    '/hanzi',
    '/hanzi?common',
    '/practice?common&id=电',
    '/grammar',
    '/?page=2',
    '/learn?id=的',
    '/about',
  ]) {
    await page.goto(route)
    await expect(page.locator('main h1')).toBeVisible()
    await fit(page)
    if (browserName === 'chromium') {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      for (const v of results.violations)
        failures.push(
          route +
            ' ' +
            v.id +
            ' ' +
            JSON.stringify(v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary])),
        )
    }
  }
  expect(failures).toEqual([])
})

test('component, word and sentence drills keep their own review histories', async ({ page }) => {
  await page.goto('/learn?id=晴')
  await expect(page.locator('.breakdown .phonetic')).toContainText('青')
  await expect(page.locator('.breakdown button')).toHaveCount(0)
  await page.goto('/practice?id=晴&skill=structure')
  await button(page, '日').click()
  await expect(page.locator('.phonetic')).toContainText('青')
  await button(page, 'Review in 10 min').click()
  await page.goto('/words?id=晴天')
  await link(page, 'Identify the word').click()
  await expect(page.locator('.challenge')).not.toContainText('晴天')
  await button(page, 'Show answer').click()
  await expect(page.locator('.challenge')).toContainText('sunny day')
  await button(page, 'Good').click()
  await page.goto('/learn?id=我')
  await expect(page.getByRole('button', { name: /Play · 我喝水。 · Synthetic/ })).toBeVisible()
  await expect(link(page, 'Rebuild')).toHaveCount(0)
  await page.goto('/practice?id=water&skill=construction')
  await expect(link(page, 'Back')).toHaveAttribute('href', '/review')
  for (const name of ['我', '喝', '水']) await button(page, name).click()
  await button(page, 'Check').click()
  await expect(page.getByRole('status')).toHaveText('Correct!')
  await expect(page.locator('.challenge')).toContainText('我喝水')
  await button(page, 'Hard').click()
  await page.locator('nav a[href="/review"]').click()
  await page.locator('.review-progress > summary').click()
  await expect(page.getByText(/Practice history/)).toHaveCount(0)
  const { cards, history } = importProgress(
    await page.evaluate(() => localStorage.getItem('mandarin.progress.v1')!),
  )
  expect(history.map(({ skill, rating }) => [skill, rating])).toEqual([
    ['structure', 'again'],
    ['hearWord', 'good'],
    ['construction', 'hard'],
  ])
  expect(cards['vocabulary:晴天'].count).toBe(0)
  expect(cards['recognition:晴'].count).toBe(0)
})

test('direct practice leaves lessons unseen and a lapse becomes due', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-02T12:00:00') })
  await page.goto('/')
  for (const id of ['木', '火']) {
    await page.goto('/practice?id=' + id + '&skill=recognition')
    await button(page, 'Show answer').click()
    await button(page, id === '木' ? 'Again' : 'Good').click()
    await expect(page.getByText('Session complete')).toBeVisible()
  }
  await page.goto('/')
  await expect(page.locator('.reading-summary strong')).toHaveText('0 / 3,500')
  await expect(page.locator('.hero .brush')).toHaveText('木')
  await page.goto('/review')
  await page.locator('.review-progress > summary').click()
  const assessment = link(page, 'Start self-assessment')
  await expect(assessment).toHaveCount(0)
  await page.clock.fastForward('11:00')
  await expect(assessment).toBeVisible()
  await expect(page.locator('nav .count')).toHaveCount(0)
  await page.goto('/')
  await link(page, 'Start lesson').click()
  await expect(page.locator('h1')).toContainText('木')
})

test('production and tone recall conceal the target until requested', async ({ page }) => {
  for (const skill of ['meaning', 'tone']) {
    await page.goto('/practice?id=木&skill=' + skill)
    const main = page.getByRole('main')
    await expect(main).not.toContainText('木')
    await expect(main).not.toContainText('mù')
    await button(page, 'Show answer').click()
    await expect(main).toContainText('木')
    await expect(main).toContainText('mù')
  }
})
