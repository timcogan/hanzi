import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import {
  cardKey,
  enqueue,
  exportProgress,
  initialCard,
  newProgress,
  viewLesson,
  type Progress,
} from '../src/engine'
import { studyOrder } from '../src/data/commonIds'

test.use({ serviceWorkers: 'block' })

async function profile(page: Page, progress: Progress) {
  await page.addInitScript((json) => {
    if (!localStorage.getItem('mandarin.progress.v1')) localStorage.setItem('mandarin.progress.v1', json)
  }, exportProgress(progress))
}

async function mockSharing(page: Page, deny = false) {
  await page.addInitScript((deny) => {
    let copied = ''
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          if (deny) throw new DOMException('Denied', 'NotAllowedError')
          copied = text
        },
        readText: async () => copied,
      },
    })
    const opened: Parameters<typeof window.open>[] = []
    Object.assign(window, { opened })
    window.open = (...args) => {
      opened.push(args)
      return null
    }
  }, deny)
  return () => page.evaluate(() => Reflect.get(window, 'opened') as string[][])
}

const saved = (page: Page) => page.evaluate(() => localStorage.getItem('mandarin.progress.v1'))
const createStory = (page: Page) =>
  page.getByRole('button', { name: /^(Create a story with AI|Crear historia con IA)$/ })

test('a review selection alone cannot create a story', async ({ page }) => {
  await profile(page, enqueue(newProgress(), '火'))
  await page.goto('/review')
  await createStory(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('p:not([role])')).toBeVisible()
  await expect(dialog.getByRole('textbox')).toHaveCount(0)
  await expect(dialog.getByRole('button')).toHaveCount(1)
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toBeHidden()
})

test('sharing uses viewed lessons, previews the length and only opens a provider on request', async ({
  page,
  context,
  baseURL,
  browserName,
}) => {
  const unexpected: string[] = []
  await context.route('**/*', (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin === new URL(baseURL!).origin && request.method() === 'GET' && !url.search)
      return route.continue()
    unexpected.push(request.url())
    return route.abort()
  })
  const data = enqueue(viewLesson(viewLesson(newProgress(), '马'), '木'), '火')
  data.settings.lang = 'es'
  data.settings.script = 'traditional'
  await profile(page, data)
  const opened = await mockSharing(page)
  await page.goto('/review')
  await createStory(page).click()
  const dialog = page.getByRole('dialog')
  const preview = dialog.getByRole('textbox')
  await expect(preview).toHaveAttribute('lang', 'es')
  const topics = dialog.getByRole('group', { name: 'Tema' })
  const fiction = topics.getByRole('radio', { name: 'Ficción' })
  await context.setOffline(true)
  await expect(fiction).toBeChecked()
  await expect(preview).toHaveValue(/historia de ficción/)
  await fiction.press('ArrowRight')
  const daily = topics.getByRole('radio', { name: 'Vida cotidiana' })
  await expect(daily).toBeChecked()
  await expect(preview).toHaveValue(/diálogo natural/)
  const slider = dialog.getByRole('slider', { name: 'Extensión de la historia' })
  await expect(slider).toHaveValue('50')
  await slider.fill('160')
  await slider.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuetext', '170 caracteres')
  await daily.press('ArrowRight')
  await expect(topics.getByRole('radio', { name: 'Noticias de hoy' })).toBeChecked()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('')
  expect(await opened()).toEqual([])
  const prompt = await preview.inputValue()
  expect(prompt).toContain('noticia publicada hoy')
  expect(prompt).toContain('170')
  expect(prompt).toContain('木')
  expect(prompt).toContain('馬')
  expect(prompt).not.toContain('火')
  await dialog.getByRole('button', { name: 'Copiar mensaje', exact: true }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(prompt)
  expect(await opened()).toEqual([])
  await context.setOffline(false)
  await expect(dialog.getByRole('button', { name: /ChatGPT/ })).toHaveAccessibleDescription(
    /reciben el mensaje en la URL/,
  )
  await dialog.getByRole('button', { name: /ChatGPT/ }).click()
  const [[url, target, options]] = await opened()
  expect(new URL(url).origin).toBe('https://chatgpt.com')
  expect(new URL(url).searchParams.get('q')).toBe(prompt)
  expect([target, options]).toEqual(['_blank', 'noopener,noreferrer'])
  await dialog.getByRole('button', { name: /Claude/ }).click()
  expect((await opened())[1][0]).toBe('https://claude.ai/new?q=' + encodeURIComponent(prompt))
  await slider.press('End')
  await expect(preview).toHaveValue(/1000 caracteres/)
  await expect(dialog.getByRole('status')).not.toContainText('Mensaje copiado')
  await dialog.getByRole('button', { name: /Gemini/ }).click()
  expect((await opened())[2]).toEqual(['https://gemini.google.com/app', '_blank', 'noopener,noreferrer'])
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await preview.inputValue())
  await slider.press('Home')
  await expect(preview).toHaveValue(/50 caracteres/)
  expect(unexpected).toEqual([])
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  if (browserName === 'chromium') {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(violations).toEqual([])
  }
})

test('clipboard denial leaves a usable link for another profile without changing its progress', async ({
  page,
  browser,
}) => {
  await profile(page, viewLesson(newProgress(), '水'))
  const opened = await mockSharing(page, true)
  await page.goto('/review')
  await expect(page.locator('.review-empty')).toBeVisible()
  await createStory(page).click()
  await page.getByRole('radio', { name: 'Everyday life' }).check()
  const slider = page.getByRole('slider', { name: 'Story length' })
  const box = (await slider.boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + 9, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.6, y, { steps: 10 })
  await page.mouse.up()
  const length = await slider.inputValue()
  expect(Number(length)).toBeGreaterThan(500)
  expect(Number(length)).toBeLessThan(700)
  const prompt = await page.getByRole('textbox').inputValue()
  expect(prompt).toContain('natural dialogue')
  expect(prompt).toContain(length + ' simplified')
  await page.getByRole('button', { name: /Gemini/ }).click()
  expect(await opened()).toEqual([])
  const manual = page.getByRole('textbox', { name: 'Copy manually' })
  await expect(manual).toHaveValue(prompt)
  await page.getByRole('button', { name: 'Open Gemini' }).click()
  expect((await opened())[0][0]).toBe('https://gemini.google.com/app')
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(manual).toHaveValue(/\/review#story=/)
  const link = new URL(await manual.inputValue())
  expect(link.hash).toMatch(/^#story=3\.en\.s\.\d+\.d\.1\.[\w-]{2}$/)
  expect(link.origin + link.pathname + link.search).toBe(page.url())
  await page.getByRole('radio', { name: 'Fiction' }).check()
  await expect(manual).toHaveCount(0)
  await expect(page.getByRole('textbox')).toHaveValue(/original short story/)

  const recipient = await browser.newPage({ serviceWorkers: 'block' })
  try {
    const original = viewLesson(newProgress(), '日')
    await profile(recipient, original)
    await recipient.goto(link.href)
    await expect(recipient.getByRole('radio', { name: 'Everyday life' })).toBeChecked()
    await expect(recipient.getByRole('textbox')).toHaveValue(prompt)
    await expect(recipient.getByRole('slider')).toHaveValue(length)
    await recipient.getByRole('link', { name: 'Skip to content' }).press('Enter')
    await expect(recipient.getByRole('main')).toBeFocused()
    await expect(recipient).toHaveURL(link.href)
    await expect(recipient.getByRole('textbox')).toHaveValue(prompt)
    expect(await saved(recipient)).toBe(exportProgress(original))
  } finally {
    await recipient.close()
  }
})

test('invalid story links never expose the local list or offer sharing actions', async ({ page }) => {
  const original = viewLesson(newProgress(), '月')
  await profile(page, original)
  await page.goto('/review#story=1.en.simplified.50.f')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('main').getByRole('button')).toHaveCount(0)
  await expect(page.getByRole('textbox')).toHaveCount(0)
  expect(await saved(page)).toBe(exportProgress(original))
})

test('3,500 characters share as text with all three assistants and stay out of provider URLs', async ({
  page,
}) => {
  const full = newProgress()
  for (const id of studyOrder) {
    full.viewedCharacters.push(id)
    full.cards[cardKey(id, 'recognition')] = initialCard(id, 'recognition', 1000)
  }
  await profile(page, full)
  const opened = await mockSharing(page)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => {
        Reflect.set(window, 'sentToApp', data)
      },
    })
  })
  await page.goto('/review')
  await createStory(page).click()
  const dialog = page.getByRole('dialog')
  const input = dialog.getByRole('textbox')
  await dialog.getByRole('radio', { name: 'Today’s news' }).check()
  await dialog.getByRole('slider').fill('430')
  const prompt = await input.inputValue()
  expect(prompt).toContain('news article published today')
  expect(prompt).toContain('430 simplified')
  expect(prompt).toContain(studyOrder.join(''))
  expect(await opened()).toEqual([])
  for (const name of ['ChatGPT', 'Claude', 'Gemini']) {
    await dialog.getByRole('button', { name: 'Copy link' }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
      /\/review#story=3\.en\.s\.430\.n\.all$/,
    )
    await dialog.getByRole('button', { name: 'Copy prompt and open ' + name }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(prompt)
  }
  expect((await opened()).map(([url]) => url)).toEqual([
    'https://chatgpt.com/',
    'https://claude.ai/new',
    'https://gemini.google.com/app',
  ])
  const download = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Download prompt (.txt)' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('hanzi.txt')
  expect(await readFile(await file.path(), 'utf8')).toBe(prompt)
  const sent = () => page.evaluate(() => Reflect.get(window, 'sentToApp'))
  expect(await sent()).toBeUndefined()
  await dialog.getByRole('button', { name: 'Share prompt with another app' }).click()
  expect(await sent()).toEqual({ text: prompt })
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(await saved(page)).toBe(exportProgress(full))
})

test('Ask AI is local and shares just the selected character and topic', async ({ page, baseURL }) => {
  const opened = await mockSharing(page)
  const progress = viewLesson(newProgress(), '火')
  progress.settings.lang = 'es'
  progress.settings.script = 'traditional'
  await profile(page, progress)
  const external: string[] = []
  page.on('request', (req) => {
    if (new URL(req.url()).origin !== new URL(baseURL!).origin) external.push(req.url())
  })
  for (const [id, target] of [
    ['请', '請 (请) · qǐng'],
    ['电', '電 (电) · diàn'],
  ]) {
    await page.goto('/learn?id=' + id + '&private=abc')
    const ask = page.getByRole('button', { name: 'Preguntar a la IA' })
    await ask.click()
    const dialog = page.getByRole('dialog')
    const preview = dialog.getByRole('textbox')
    await expect(preview).toHaveValue(/ilustración original/)
    expect(await preview.inputValue()).toContain(target)
    await expect(preview).toHaveValue(/tradicionales/)
    await dialog.getByRole('radio', { name: 'Parecidos' }).check()
    await expect(preview).toHaveValue(/visualmente parecidos/)
    await dialog.getByRole('radio', { name: 'Gramática' }).check()
    await expect(preview).toHaveValue(/tres oraciones/)
    expect(await preview.inputValue()).not.toMatch(/火|private|abc|127\.0\.0\.1/)
    await expect(dialog.getByRole('button', { name: /Copiar enlace/ })).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Copiar mensaje', exact: true }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await preview.inputValue())
    await expect(dialog.getByRole('button', { name: /Claude|Gemini|ChatGPT/ })).toHaveCount(3)
    expect(await opened()).toEqual([])
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    if (id === '电') {
      await dialog.getByRole('button', { name: /ChatGPT/ }).click()
      const [[url]] = await opened()
      expect(new URL(url).searchParams.get('q')).toBe(await preview.inputValue())
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  }
  expect(external).toEqual([])
})
