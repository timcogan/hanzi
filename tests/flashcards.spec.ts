import { expect, test, type Page } from '@playwright/test'
import { preview } from 'vite'
import { art } from '../src/graph'
import {
  day,
  enqueue,
  exportProgress,
  importProgress,
  newProgress,
  rate,
  readingProgress,
  type Progress,
} from '../src/engine'

async function seedProgress(page: Page, progress: Progress) {
  await page.addInitScript((json) => {
    if (!localStorage.getItem('mandarin.progress.v1')) localStorage.setItem('mandarin.progress.v1', json)
  }, exportProgress(progress))
}

async function openReview(page: Page, progress: Progress) {
  await seedProgress(page, progress)
  await page.goto('/review')
  return page.locator('.review-card')
}

test('flashcards follow study order without rating or rescheduling the selected characters', async ({
  page,
}) => {
  const now = Date.now()
  // Add in reverse order, with two skills for 水 and a retained card for 木.
  let p = enqueue(newProgress(), '水')
  p = enqueue(p, '水', 'tone')
  p = enqueue(p, '火')
  p = rate(p, '木', 'recognition', 'good', now - day)
  p = rate(p, '木', 'recognition', 'good', now)
  const card = await openReview(page, p)
  const face = card.locator('.brush')
  const show = card.getByRole('button', { name: 'Show definition' })
  const next = card.getByRole('button', { name: 'Next character' })
  const example = card.locator('.review-context')
  await expect(face).toHaveText('木')
  await expect(example).toHaveText('这是木头。')
  await expect(example.locator('[lang="zh-Hans"] mark')).toHaveText('木')
  const target = example.locator('mark')
  await expect(target).toBeVisible()
  await expect(target).toHaveCSS('color', 'rgb(180, 64, 18)')
  await expect(target).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(target).toHaveCSS('box-shadow', 'none')
  await expect(target).toHaveCSS('text-decoration-line', 'none')
  await expect(target).toHaveCSS('border-bottom-width', '0px')
  await expect(card.getByRole('button')).toHaveCount(2)
  await expect(page.locator('.review-skills')).toHaveCount(0)
  for (const section of ['.review-list', '.review-progress']) {
    await expect(page.locator(section + ' > summary')).toBeVisible()
    await expect(page.locator(section)).toHaveJSProperty('open', false)
  }

  await expect(card).not.toContainText(/mù|wood/)
  await expect(card.locator('img')).toBeHidden()
  await show.click()
  await expect(card.getByRole('button')).toHaveCount(2)
  await expect(card.locator('.review-definition')).toContainText('mù')
  await expect(card.locator('.review-definition')).toContainText('wood')
  await expect(example.locator('[lang="zh-Latn"]')).toHaveText('zhè shì mùtou')
  await expect(example.getByText('This is wood.', { exact: true })).toBeVisible()
  await expect(card.locator('img')).toBeVisible()
  await expect(card.locator('img')).toHaveAttribute('alt', '')
  await card.getByRole('button', { name: 'Hide definition' }).click()
  await expect(example).toHaveText('这是木头。')
  await expect(card).not.toContainText(/mù|wood/)
  await expect(card.locator('img')).toBeHidden()

  await show.click()
  await next.click()
  await expect(face).toHaveText('火')
  await expect(example).toHaveText('火很大。')
  await expect(example.locator('mark')).toHaveText('火')
  await expect(show).toBeVisible()
  await expect(card).not.toContainText(/huǒ|fire/)
  await next.click()
  await expect(face).toHaveText('水')
  await next.click()
  await expect(page.getByRole('main').getByRole('link', { name: /learn/i })).toBeVisible()
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(face).toHaveText('木')
  await expect(show).toBeVisible()

  const stored = await page.evaluate(() => localStorage.getItem('mandarin.progress.v1')!)
  const after = importProgress(stored)
  expect(after.history).toEqual(p.history)
  expect(after.cards).toEqual(p.cards)
  expect(after.viewedCharacters).toEqual([])
  expect(readingProgress(after)).toEqual({ learned: 0, goal: 3500 })
})

test('Spanish flashcards reveal a traditional dictionary character and restart face down', async ({
  page,
}) => {
  const p = enqueue(newProgress(), '马')
  p.settings.lang = 'es'
  p.settings.script = 'traditional'
  const card = await openReview(page, p)
  await expect(card.locator('.brush')).toHaveText('馬')
  const example = card.locator('.review-context')
  await expect(example).toHaveText('我有一匹馬。')
  await expect(example.locator('[lang="zh-Hant"] mark')).toHaveText('馬')
  await expect(card).not.toContainText(/mǎ|caballo/)
  const show = card.getByRole('button', { name: 'Ver definición' })
  await show.click()
  await expect(card.locator('.review-definition')).toContainText('mǎ')
  await expect(card.locator('.review-definition')).toContainText('caballo')
  await expect(example.locator('p')).toHaveText(['我有一匹馬。', 'wǒ yǒu yì pǐ mǎ', 'Tengo un caballo.'])
  await expect(card.getByRole('button', { name: 'Ocultar definición' })).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1)
  await card.getByRole('button', { name: 'Siguiente carácter' }).click()
  await page.getByRole('button', { name: 'Volver a empezar' }).click()
  await expect(show).toBeVisible()
  await expect(example).toHaveText('我有一匹馬。')
  await expect(card).not.toContainText(/mǎ|caballo/)
})

test('an illustrated dictionary lesson keeps its watercolor hidden until the answer', async ({
  page,
}) => {
  const p = enqueue(newProgress(), '龙')
  p.settings.lang = 'es'
  p.settings.script = 'traditional'
  const card = await openReview(page, p)
  await expect(card.locator('.brush')).toHaveText('龍')
  await expect(card.locator('img')).toHaveCount(0)
  await card.getByRole('button', { name: 'Ver definición' }).click()
  await expect(card.locator('img')).toHaveAttribute('src', art('龙')!)
  await expect(card.locator('.review-definition')).toContainText('dragón')
  await card.getByRole('link', { name: 'Ir a la lección' }).click()
  await expect(page.locator('.dictionary-detail img')).toHaveAttribute('src', art('龙')!)
  await expect(page.locator('.character-examples .example').first().locator('mark')).toHaveText('龍')
})

test('Spanish review loads a dictionary example offline and reveals its Spanish translation', async ({
  page,
}) => {
  const p = enqueue(newProgress(), '脑')
  p.settings.lang = 'es'
  await seedProgress(page, p)
  // Stop the origin before opening Review so the dictionary example must load from the worker.
  const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
  const address = server.httpServer.address()
  if (!address || typeof address === 'string') throw new Error('No preview server')
  const root = 'http://127.0.0.1:' + address.port
  try {
    await page.goto(root + '/')
    await page.waitForFunction(() => !!navigator.serviceWorker?.controller)
  } finally {
    if ('closeAllConnections' in server.httpServer) server.httpServer.closeAllConnections()
    await server.close()
  }

  await page.goto(root + '/review')
  const card = page.locator('.review-card')
  const example = card.locator('.review-context')
  await expect(card.locator('.brush')).toHaveText('脑')
  await expect(example).toHaveText('电脑')
  await expect(example.locator('mark')).toHaveText('脑')
  await card.getByRole('button', { name: 'Ver definición' }).click()
  await expect(example.locator('p')).toHaveText(['电脑', 'diàn nǎo', 'computadora'])
  await expect(example.locator('[lang="en"]')).toHaveCount(0)
  await card.getByRole('button', { name: 'Ocultar definición' }).click()
  await expect(example).toHaveText('电脑')
})

test('due recognition shows the example while meaning recall keeps the character hidden', async ({
  page,
}) => {
  const now = Date.now()
  const p = enqueue(newProgress(), '水', 'recognition', now - 60_000)
  await seedProgress(page, enqueue(p, '火', 'meaning', now - 30_000))
  await page.goto('/review?due')
  const challenge = page.locator('.challenge')
  const example = challenge.locator('.review-context')
  await expect(example).toHaveText('我喝水。')
  await expect(example.locator('mark')).toHaveText('水')
  await challenge.getByRole('button', { name: 'Show answer' }).click()
  await expect(example.locator('p')).toHaveText(['我喝水。', 'wǒ hē shuǐ', 'I drink water.'])
  await challenge.getByRole('button', { name: 'Good' }).click()
  await expect(challenge).toContainText('Write the character from memory.')
  await expect(example).toHaveCount(0)
  await expect(challenge).not.toContainText('火')
})

test('removing the open character advances to the next one with the answer hidden', async ({ page }) => {
  const p = ['木', '火', '山'].reduce((p, id) => enqueue(p, id), newProgress())
  const card = await openReview(page, p)
  await card.getByRole('button', { name: 'Next character' }).click()
  await card.getByRole('button', { name: 'Show definition' }).click()
  await expect(card.locator('.review-definition')).toContainText('fire')
  await page.locator('.review-list > summary').click()
  await page.getByRole('button', { name: 'Remove from review · 火' }).click()
  await expect(card.locator('.brush')).toHaveText('山')
  await expect(card).not.toContainText('mountain')
  await expect(card.getByRole('button', { name: 'Show definition' })).toBeVisible()
  await page.getByRole('button', { name: 'Remove from review · 山' }).click()
  await expect(card.getByRole('button', { name: 'Start over' })).toBeVisible()
})

for (const [lang, id, face, meaning] of [
  ['en', '火', '火', 'fire'],
  ['es', '马', '馬', 'caballo'],
] as const) {
  test(`the lesson link returns to the revealed second card for ${face}`, async ({ page }) => {
    const p = enqueue(enqueue(newProgress(), '木'), id)
    const es = lang === 'es'
    p.settings.lang = lang
    if (es) p.settings.script = 'traditional'
    const card = await openReview(page, p)
    const lesson = card.getByRole('link', {
      name: es ? 'Ir a la lección' : 'Go to Lesson',
      exact: true,
    })
    const back = page.getByRole('link', {
      name: es ? 'Volver al repaso' : 'Back to review',
      exact: true,
    })
    await card.getByRole('button', { name: es ? 'Siguiente carácter' : 'Next character' }).click()
    await expect(card.locator('.brush')).toHaveText(face)
    await expect(lesson).toHaveCount(0)
    await card.getByRole('button', { name: es ? 'Ver definición' : 'Show definition' }).click()

    for (const method of ['browser', 'lesson']) {
      await expect(lesson).toBeVisible()
      await lesson.click()
      await expect(page).toHaveURL(
        (url) => url.pathname === '/learn' && url.searchParams.get('id') === id,
      )
      await expect(page.locator('.character-top .brush')).toHaveText(face)
      await expect(back).toBeVisible()
      if (method === 'browser') await page.goBack()
      else await back.click()
      await expect(card.locator('.brush')).toHaveText(face)
      await expect(card.locator('.review-definition')).toContainText(meaning)
    }

    await card.getByRole('button', { name: es ? 'Ocultar definición' : 'Hide definition' }).click()
    await expect(lesson).toHaveCount(0)
    const stored = await page.evaluate(() => localStorage.getItem('mandarin.progress.v1')!)
    expect(importProgress(stored).viewedCharacters).toEqual([id])
    await page.goto('/')
    await expect(page.locator('.reading-summary strong')).toHaveText(es ? '1 / 3.500' : '1 / 3,500')
  })
}

test('traditional review uses the form from the word even when Unihan lists multiple variants', async ({
  page,
}) => {
  const p = enqueue(newProgress(), '发')
  p.settings.script = 'traditional'
  const card = await openReview(page, p)
  for (const view of [card, page.locator('.challenge')]) {
    if (view !== card) await page.goto('/review?due')
    await expect(view.locator('.brush')).toHaveText('發')
    await expect(view.locator('.review-context')).toHaveText('信發出去了。')
    await expect(view.locator('mark')).toHaveText('發')
    await view.getByRole('button', { name: view === card ? 'Show definition' : 'Show answer' }).click()
    await expect(view.locator('.review-context')).toContainText('xìn fā chū qù le')
  }
})
