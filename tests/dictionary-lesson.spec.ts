import { test, expect } from '@playwright/test'

test('dictionary lessons connect the sound and shape with a word and another lesson', async ({
  page,
}) => {
  await page.goto('/learn?id=电')
  await expect(page.locator('.dictionary-detail .facts')).toContainText('5')
  await expect(page.getByRole('button', { name: 'Ask AI' })).toBeVisible()
  const line = page.locator('.character-examples .example').first()
  await expect(line.locator('mark')).toHaveText('电')
  await expect(line).toContainText('computer')
  await page.getByRole('checkbox', { name: 'Pinyin' }).uncheck()
  await expect(line).not.toContainText('diàn nǎo')
  await line.getByRole('button', { name: '脑', exact: true }).click()
  await expect(line.getByRole('button', { name: /nǎo · Native/ })).toBeVisible()
  await line.getByRole('link', { name: /脑/ }).click()
  await expect(page.locator('.dictionary-detail .brush')).toHaveText('脑')
  await expect(page.locator('.graphic-parts [lang=zh] span')).toHaveCount(2)
  await expect(page.locator('.graphic-parts button')).toHaveCount(0)
  expect(await page.evaluate(() => document.body.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('a neutral syllable has bundled contextual audio and no guessed isolated pronunciation', async ({
  page,
}) => {
  await page.goto('/learn?id=呢')
  await expect(page.locator('.character-reading').first().locator('b')).toHaveText('ne')
  await expect(page.locator('.character-reading').first()).toContainText('In context')
  const sound = page.getByRole('button', { name: 'Play · 你呢？ · Synthetic voice', exact: true })
  const request = page.waitForResponse((r) =>
    decodeURIComponent(r.url()).endsWith('/audio/tts-你呢？.mp3'),
  )
  await sound.click()
  expect((await request).ok()).toBe(true)
})
