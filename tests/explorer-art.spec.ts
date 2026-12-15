import { expect, test } from '@playwright/test'
import { studyOrder } from '../src/data/commonIds'
import { art } from '../src/graph'

test('Explore keeps character artwork linked through searches and filters', async ({ page }) => {
  await page.goto('/hanzi')
  const links = page.locator('.catalog .word-link')
  const pictures = links.locator('img')
  const firstPage = studyOrder.slice(0, 30)
  await expect(links.locator('.brush')).toHaveText(firstPage)
  expect(await pictures.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('src')))).toEqual(
    firstPage.map(art),
  )
  await expect(pictures.first()).toHaveAttribute('alt', '')

  await page.getByLabel('Components').selectOption('木')
  await expect(pictures).toHaveAttribute('src', art('林')!)
  await pictures.click()
  await expect(page.locator('.character-top img')).toHaveAttribute('src', art('林')!)

  await page.getByRole('link', { name: 'Explore', exact: true }).click()
  const search = page.getByRole('searchbox')
  await search.fill('樹')
  await expect(pictures).toHaveAttribute('src', art('树')!)
  await pictures.scrollIntoViewIfNeeded()
  await expect
    .poll(() => pictures.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await search.fill('龍')
  await expect(links.locator('.brush')).toHaveText('龙')
  await expect(pictures).toHaveCount(0)

  await page.getByRole('link', { name: 'Filter by progress' }).click()
  await page.getByLabel('Progress').selectOption('learned')
  await expect(pictures).toHaveAttribute('src', art('林')!)
})

test('Explore pages through the learning path and starts filtered ranges at one', async ({ page }) => {
  await page.goto('/hanzi')
  const range = page.getByRole('combobox', { name: 'Character range' })
  const previous = page.getByRole('button', { name: 'Previous characters' })
  const next = page.getByRole('button', { name: 'Next characters' })
  const glyphs = page.locator('.catalog .word-link .brush')
  await expect(range.locator('option')).toHaveCount(117)
  await expect(range.locator('option:checked')).toHaveText('1–30')
  await expect(previous).toBeDisabled()
  await next.click()
  await expect(range.locator('option:checked')).toHaveText('31–60')
  await expect(glyphs).toHaveText(studyOrder.slice(30, 60))
  await previous.click()
  await expect(glyphs).toHaveText(studyOrder.slice(0, 30))

  const more = page.getByRole('button', { name: 'Next page', exact: true })
  await more.click()
  await expect(range).toBeInViewport()
  await expect(range.locator('option:checked')).toHaveText('31–60')
  await expect(glyphs.first()).toHaveText(studyOrder[30])
  await range.selectOption({ label: '3,481–3,500' })
  await expect(range).toHaveValue('117')
  await expect(glyphs).toHaveText(studyOrder.slice(-20))
  await expect(next).toBeDisabled()
  await expect(more).toHaveCount(0)

  await page.getByRole('combobox', { name: 'Identify the tone' }).selectOption('4')
  await expect(range).toHaveValue('1')
  await expect(glyphs).toHaveCount(30)
  await expect(glyphs.first()).toHaveText('木')
  await page.getByRole('searchbox').fill('山')
  await expect(page.getByRole('status')).toHaveText('0 results')
  await expect(glyphs).toHaveCount(0)
  await expect(range).toHaveCount(0)
  await expect(previous).toHaveCount(0)
  await expect(next).toHaveCount(0)
})
