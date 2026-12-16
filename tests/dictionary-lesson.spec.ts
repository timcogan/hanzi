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

test('the same word plays the reading shown in each lesson, even with pinyin hidden', async ({
  page,
}) => {
  for (const [id, word, pinyin, file] of [
    ['精', '精神', 'jīng shen', 'tts-精神-jing1-shen5.mp3'],
    ['神', '精神', 'jīng shén', 'tts-精神.mp3'],
    ['啦', '哗啦', 'huá la', 'tts-哗啦-hua2-la5.mp3'],
    ['哗', '哗啦', 'huā lā', 'tts-哗啦.mp3'],
  ]) {
    await page.goto('/learn?id=' + id)
    const line = page.locator('.character-examples .example').filter({ hasText: word })
    const toggle = page.getByRole('checkbox', { name: 'Pinyin' })
    await toggle.check()
    await expect(line).toContainText(pinyin)
    await toggle.uncheck()
    const response = page.waitForResponse((r) => r.url().endsWith('.mp3'))
    await line.getByRole('button', { name: 'Play · ' + word + ' · Synthetic voice' }).click()
    const result = await response
    expect(decodeURIComponent(new URL(result.url()).pathname)).toBe('/audio/' + file)
    expect(result.ok()).toBe(true)
  }
})
