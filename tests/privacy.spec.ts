import { test, expect } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

test('Cloudflare serves the exact app shell and installs the offline cache from a deep link', async ({
  page,
  request,
}) => {
  const html = readFileSync('dist/index.html')
  for (const path of ['/', '/review', '/learn?id=木']) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(200)
    expect((await response.body()).equals(html), path).toBe(true)
    expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  }
  for (const path of ['/_headers', '/wrangler.json', '/CNAME', '/audio/missing.mp3']) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
  await page.goto('/review')
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller)
  await expect(page.getByRole('main')).toBeVisible()
  const cached = await page.evaluate(async () => (await caches.match('/'))?.text())
  expect(cached).toBe(html.toString('utf8'))
})

test('production limits permissions, loads pinned first-party assets and keeps searches local', async ({
  page,
  context,
  baseURL,
}) => {
  const unexpected: string[] = []
  const sample = 'private-search-marker'
  const origin = new URL(baseURL!).origin
  context.on('request', (request) => {
    const url = new URL(request.url())
    if (
      url.origin !== origin ||
      request.method() !== 'GET' ||
      request.postDataBuffer() ||
      url.href.includes(sample)
    )
      unexpected.push(request.url())
  })
  page.on('websocket', (socket) => unexpected.push(socket.url()))
  const response = await page.goto('/')
  const headers = response!.headers()
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['referrer-policy']).toBe('no-referrer')
  expect(headers['x-dns-prefetch-control']).toBe('off')
  expect(headers['permissions-policy']).toContain('microphone=(self)')
  expect(headers['permissions-policy']).toContain('camera=()')
  expect(headers['x-content-type-options']).toBe('nosniff')
  const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')
  for (const directive of [
    "default-src 'none'",
    "script-src 'self'",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "form-action 'none'",
    "base-uri 'none'",
  ])
    expect(policy).toContain(directive)
  expect(policy).not.toContain('unsafe-')
  expect(await page.locator('meta[name=referrer]').getAttribute('content')).toBe('no-referrer')
  // Inspect the served HTML before Vite adds preloads for lazy imports at runtime.
  const assets = await page.evaluate(
    (html) => {
      const document = new DOMParser().parseFromString(html, 'text/html')
      const nodes = document.querySelectorAll('script,link[rel=stylesheet],link[rel=modulepreload]')
      return Array.from(nodes, (node) => ({
        path: node.getAttribute('src') ?? node.getAttribute('href'),
        integrity: node.getAttribute('integrity'),
      }))
    },
    await response!.text(),
  )
  expect(assets.length).toBeGreaterThanOrEqual(2)
  for (const { path, integrity } of assets) {
    expect(path).toMatch(/^\/assets\/[\w.-]+\.(js|css)$/)
    expect(integrity).toBe(
      'sha384-' +
        createHash('sha384')
          .update(readFileSync('dist' + path))
          .digest('base64'),
    )
  }
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller)
  const explore = page.getByRole('link', { name: 'Explore', exact: true })
  await expect(explore).toHaveAttribute('href', '/hanzi')
  await explore.click()
  await expect(page).toHaveURL(origin + '/hanzi')
  for (const path of ['/hanzi', '/hanzi?common', '/words']) {
    if (path !== '/hanzi') await page.goto(path)
    const search = page.getByRole('searchbox')
    await expect(search).toHaveAttribute('spellcheck', 'false')
    await expect(search).toHaveAttribute('autocomplete', 'off')
    await expect(search).toHaveAttribute('autocorrect', 'off')
    await search.fill(sample)
    await expect(page.getByText('No matches.', { exact: false })).toBeVisible()
    expect(page.url()).not.toContain(sample)
    expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
      sample,
    )
  }
  await page.goto('/about')
  await expect(page.locator('main a[href="https://tim.cogan.dev"]')).toBeVisible()
  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await page.getByRole('link', { name: 'Start lesson' }).click()
  await page
    .getByRole('button', { name: /Play · 木 ·/ })
    .first()
    .click()
  await expect(page.getByRole('button', { name: 'Add to review' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(page.locator('.character-top .brush')).toHaveText('火')
  await page.getByRole('link', { name: 'Review', exact: true }).click()
  await expect(page.locator('.review-card .brush')).toHaveText('木')
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export progress' }).click()
  const file = await (await download).path()
  page.once('dialog', (dialog) => dialog.accept())
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.getByText('Local data updated.')).toBeVisible()
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(sample)
  expect(await context.cookies()).toEqual([])
  expect(unexpected).toEqual([])
})

test('oversized import leaves progress intact and permanent erasure requires confirmation', async ({
  page,
}) => {
  await page.goto('/learn?id=木')
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(page.locator('.character-top .brush')).toHaveText('火')
  await page.getByRole('link', { name: 'Settings' }).click()
  const current = await page.evaluate(() => localStorage.getItem('mandarin.progress.v1'))
  expect(current).toBeTruthy()
  await page.locator('input[type=file]').setInputFiles({
    name: 'large.json',
    mimeType: 'application/json',
    buffer: Buffer.alloc(8 * 1024 * 1024 + 1, 32),
  })
  await expect(page.getByRole('status')).toContainText('8 MiB')
  expect(await page.evaluate(() => localStorage.getItem('mandarin.progress.v1'))).toBe(current)
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Reset all data' }).click()
  const restore = page.getByRole('button', { name: 'Restore previous data' })
  const erase = page.getByRole('button', { name: 'Erase progress and backups' })
  await expect(restore).toBeVisible()
  page.once('dialog', (d) => d.dismiss())
  await erase.click()
  await expect(restore).toBeVisible()
  page.once('dialog', (d) => d.accept())
  await erase.click()
  await expect(restore).toHaveCount(0)
  await page.reload()
  await expect(erase).toBeVisible()
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => k.startsWith('mandarin.progress.')),
    ),
  ).toEqual([])
})

test('an embedded copy on a static host offers a new tab without opening learner data', async ({
  page,
}) => {
  // Emulate hosting that serves only the built HTML without extra HTTP headers.
  await page.route('**/host-test', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<iframe src="/tones"></iframe>' }),
  )
  await page.route('**/tones', (route) =>
    route.fulfill({ contentType: 'text/html', path: 'dist/index.html' }),
  )
  await page.goto('/host-test')
  const frame = page.frameLocator('iframe')
  await expect(frame.getByRole('link', { name: /Open Hanzi/ })).toHaveAttribute(
    'rel',
    'noopener noreferrer',
  )
  await expect(frame.locator('button')).toHaveCount(0)
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([])
})
