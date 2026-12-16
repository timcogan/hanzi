import { test, expect } from '@playwright/test'
import { cardKey, enqueue, exportProgress, initialCard, newProgress, rate } from '../src/engine'
import { studyOrder } from '../src/data/commonIds'

test('choose characters on Learn and remove or restore them from Review, lessons and Explore', async ({
  page,
}) => {
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const list = page.locator('.review-list')
  await button('Language EN').click()
  await button('Español').click()
  await button('Añadir al repaso · 木').click()
  const review = page.locator('nav a[href="/review"]')
  await expect(review).toHaveText('Repasar')
  await expect(page.locator('nav .count')).toHaveCount(0)
  await expect(page.locator('.reading-summary strong')).toHaveText('0 / 3.500')
  await expect(page.locator('.hero .brush')).toHaveText('木')
  await button('Quitar del repaso · 木').click()
  await button('Añadir al repaso · 木').click()
  await button('Siguientes caracteres').click()
  await button('Añadir al repaso · 言').click()
  await review.click()
  await list.locator('summary').click()
  await expect(list.locator('.tile .brush')).toHaveText(['木', '言'])
  await button('Quitar del repaso · 木').click()
  await expect(list.locator('.tile .brush')).toHaveText(['言'])
  await button('Deshacer').click()
  await expect(list.locator('.tile .brush')).toHaveText(['木', '言'])
  await button('Quitar del repaso · 言').click()
  await page.reload()
  await list.locator('summary').click()
  await expect(list.locator('.tile .brush')).toHaveText(['木'])
  await list.locator('.tile').click()
  await button('Quitar del repaso').click()
  await expect(button('Añadir al repaso')).toHaveCount(0)
  await expect(button('Listo')).toHaveAccessibleDescription('Se añadirá este carácter al repaso.')
  await review.click()
  await expect(list.locator('.tile')).toHaveCount(0)
  await page.getByRole('link', { name: 'Añadir caracteres' }).click()
  await expect(button('Añadir al repaso · 木')).toBeInViewport()
  await expect(page.locator('.reading-summary strong')).toHaveText('1 / 3.500')
  await expect(page.locator('#path .tile').first().locator('.state')).toHaveAccessibleName('Aprendido')
  await page.locator('nav a[href="/hanzi"]').click()
  await page.getByRole('searchbox').fill('龍')
  await button('Añadir al repaso').click()
  await expect(review).toHaveText('Repasar')
  await button('Quitar del repaso').click()
  await expect(button('Añadir al repaso')).toBeVisible()
  await page.goto('/')
  await expect(page.locator('.reading-summary strong')).toHaveText('1 / 3.500')
})

test('removing a practiced character keeps its history without extra practice controls', async ({
  page,
}) => {
  const progress = rate(newProgress(), '木', 'recognition', 'good')
  await page.addInitScript((data) => {
    if (!localStorage.getItem('mandarin.progress.v1')) localStorage.setItem('mandarin.progress.v1', data)
  }, exportProgress(progress))
  await page.goto('/review')
  await expect(page.locator('.review-list .tile')).toHaveCount(1)
  await page.locator('.review-progress > summary').click()
  await expect(page.getByRole('link', { name: 'Extra practice' })).toHaveCount(0)
  await page.locator('.review-progress > summary').click()
  await page.locator('.review-list > summary').click()
  await page.getByRole('button', { name: 'Remove from review · 木' }).click()
  await page.goto('/review?extra')
  await expect(page.locator('.challenge')).toHaveCount(0)
  await expect(page.locator('.review-history')).toHaveCount(0)
  const historyLength = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('mandarin.progress.v1')!).history.length)
  expect(await historyLength()).toBe(1)
  await expect(page.locator('.review-empty')).toBeVisible()
  await expect(page.locator('.review-card')).toHaveCount(0)
  await page.goto('/practice?id=木&skill=recognition')
  await page.getByRole('button', { name: 'Show answer' }).click()
  await page.getByRole('button', { name: 'Good' }).click()
  await expect(page.getByText('Not in review')).toBeVisible()
  await page.goto('/')
  await page.getByRole('button', { name: 'Add to review · 木' }).click()
  await page.goto('/review')
  await expect(page.locator('.review-list .tile')).toHaveCount(1)
  await expect(page.locator('.review-history')).toHaveCount(0)
  expect(await historyLength()).toBe(2)
  await expect(page.locator('nav a[href="/review"]')).toHaveText('Review')
})

test('the review list handles passing a page boundary in both directions', async ({ page }) => {
  const p = studyOrder.slice(0, 31).reduce((p, id) => enqueue(p, id), newProgress())
  await page.addInitScript(
    (data) => localStorage.setItem('mandarin.progress.v1', data),
    exportProgress(p),
  )
  await page.goto('/review')
  const list = page.locator('.review-list')
  await list.locator('summary').click()
  await expect(list.locator('.tile')).toHaveCount(30)
  await page.getByRole('button', { name: 'Next characters' }).click()
  await expect(list.locator('.tile .brush')).toHaveText(['言'])
  await page.getByRole('button', { name: 'Remove from review · 言' }).click()
  await expect(list.locator('.tile')).toHaveCount(30)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(list.locator('.tile .brush')).toHaveText(['言'])
})

test('viewing a lesson counts once across Learn and Explore without adding it to review', async ({
  page,
}) => {
  await page.goto('/hanzi?id=木')
  await expect(page.locator('.character-top .brush')).toHaveText('木')
  await page.goto('/')
  const meter = page.locator('.reading-summary strong')
  await expect(meter).toHaveText('1 / 3,500')
  await expect(page.locator('.hero .brush')).toHaveText('木')
  await expect(page.getByRole('button', { name: 'Add to review · 木' })).toBeVisible()
  await page.goto('/learn?id=木')
  await expect(page.locator('.character-top .brush')).toHaveText('木')
  await page.goto('/hanzi?id=马')
  await expect(page.locator('.dictionary-detail .brush')).toHaveText('马')
  await expect(page.getByRole('button', { name: 'Add to review' })).toHaveCount(0)
  await page.goto('/')
  await expect(meter).toHaveText('2 / 3,500')
  await expect(page.locator('.hero .brush')).toHaveText('木')
  await page.goto('/review')
  await expect(page.locator('.review-empty')).toBeVisible()
})

test('a lesson view survives leaving as soon as its content appears', async ({ page }) => {
  await page.addInitScript(() => {
    // Capture once, before a later render could hide a missed save on fast navigation.
    const observer = new MutationObserver(() => {
      if (!document.querySelector('.lesson-grid h1')) return
      observer.disconnect()
      const data = JSON.parse(localStorage.getItem('mandarin.progress.v1') ?? '{}')
      Reflect.set(window, 'firstLessonSnapshot', data.viewedCharacters ?? [])
    })
    observer.observe(document, { childList: true, subtree: true })
  })
  for (const [path, expected] of [
    ['/learn?id=水', ['水']],
    ['/hanzi?id=电', ['水', '电']],
  ] as const) {
    await page.goto(path)
    await expect(page.locator('.lesson-grid h1')).toBeVisible()
    expect(await page.evaluate(() => Reflect.get(window, 'firstLessonSnapshot'))).toEqual(expected)
  }
})

test('Done adds to review, advances the lesson and persists without a rating', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Start lesson' }).click()
  await expect(page.locator('h1')).toContainText('Character 1 · 木')
  const done = page.getByRole('button', { name: 'Done', exact: true })
  const heading = page.locator('h1')
  await expect(page.getByRole('link', { name: 'Practice', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Add to review' })).toHaveCount(0)
  await expect(done).toHaveAccessibleDescription('This character will be added to review.')
  await done.click()
  await expect(heading).toContainText('Character 2 · 火')
  await expect(page.locator('nav a[href="/review"]')).toHaveText('Review')
  await page.goto('/')
  await expect(page.locator('.hero .brush')).toHaveText('火')
  const tiles = page.locator('#path .tile')
  await expect(tiles.nth(0).locator('.state')).toHaveAccessibleName('Learned')
  await expect(tiles.nth(1).locator('.state')).toHaveAccessibleName('Learned')
  await expect(tiles.nth(2).locator('.state')).toHaveCount(0)
  await expect(page.locator('.reading-summary strong')).toHaveText('2 / 3,500')
  await page.getByRole('button', { name: 'Language EN' }).click()
  await page.getByRole('button', { name: 'Español' }).click()
  await page.reload()
  await page.getByRole('link', { name: 'Continuar lección' }).click()
  await expect(heading).toContainText('2 · 火')
  await page.getByRole('button', { name: 'Listo', exact: true }).click()
  await expect(heading).toContainText('3 · 山')
  await page.goto('/review')
  await expect(page.locator('.review-list .tile .brush')).toHaveText(['木', '火'])
  await page.locator('.review-list > summary').click()
  await page.locator('.review-list .tile').first().click()
  const repeated = page.getByRole('button', { name: 'Listo', exact: true })
  await expect(repeated).toHaveAccessibleDescription('Ya está en tu repaso.')
  await repeated.click()
  await expect(heading).toContainText('3 · 山')
  await page.goto('/review')
  await expect(page.locator('.review-list .tile .brush')).toHaveText(['木', '火'])
})

test('Done follows the same order through standalone components and detailed lessons', async ({
  page,
}) => {
  await page.goto('/hanzi')
  await expect(page.locator('.catalog .word-link .brush')).toHaveText(studyOrder.slice(0, 30))
  await page.goto('/learn?id=你')
  const done = page.getByRole('button', { name: 'Done', exact: true })
  await done.click()
  const dictionary = page.locator('.dictionary-detail .brush')
  await expect(dictionary).toHaveText('女')
  await expect(page.getByRole('button', { name: 'Add to review' })).toHaveCount(0)
  await expect(page.locator('.dictionary-detail .related a')).toContainText('好')
  await done.click()
  await expect(dictionary).toHaveText('子')
  await done.click()
  await expect(page.locator('h1')).toContainText('21 · 好')
  await expect(page.locator('.related a').filter({ hasText: '女' })).toContainText('nǚ')
  await page.goto('/learn?id=口')
  const links = page.locator('.related a')
  await links.filter({ hasText: '喝' }).click()
  await expect(page.locator('.breakdown dt')).toHaveText(['口', '曷'])
  await expect(page.locator('.breakdown .semantic')).toContainText('mouth')
  await expect(page.locator('.breakdown .phonetic')).toContainText('hé')
  await expect(page.locator('.breakdown button')).toHaveCount(0)
  await links.filter({ hasText: '口' }).click()
  await expect(page.locator('h1')).toContainText('8 · 口')
  await expect(page.locator('.breakdown')).toHaveCount(0)
  await expect(page.getByText('Study this shape as a whole.')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Identify the components' })).toHaveCount(0)
  await page.goto('/review')
  await expect(page.locator('.review-list .tile .brush')).toHaveText(['你', '女', '子'])
})

test('finishing the last pending character opens Review with the complete selection', async ({
  page,
}) => {
  const p = newProgress()
  const last = studyOrder.at(-1)!
  for (const id of studyOrder.slice(0, -1)) {
    p.viewedCharacters.push(id)
    p.completedCharacters.push(id)
    p.cards[cardKey(id, 'recognition')] = { ...initialCard(id, 'recognition', 1), due: 1 }
  }
  await page.addInitScript((data) => {
    if (!localStorage.getItem('mandarin.progress.v1')) localStorage.setItem('mandarin.progress.v1', data)
  }, exportProgress(p))
  await page.goto('/learn?id=' + last)
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(page).toHaveURL('/review')
  await expect(page.locator('.review-list > summary')).toContainText('3,500')
  await expect(page.locator('nav a[href="/review"]')).toHaveText('Review')
  await page.goto('/')
  await expect(page.locator('.hero')).toContainText('Learning path complete')
  await expect(page.locator('.reading-summary strong')).toHaveText('3,500 / 3,500')
})

test('component descriptions stay separate from navigation and simple lessons omit the breakdown', async ({
  page,
}) => {
  await page.goto('/learn?id=火')
  await expect(page.getByRole('heading', { name: 'Examples' })).toBeVisible()
  await expect(page.locator('.breakdown, .related, a[href^="/words"]')).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText(/Extra practice|Vocabulary/)
  await page.goto('/learn?id=林')
  await expect(page.locator('.breakdown dt')).toHaveText('木 + 木')
  await expect(page.locator('.breakdown dl :is(a, button)')).toHaveCount(0)
  await page.locator('.related a').click()
  await expect(page.locator('.character-top .brush')).toHaveText('木')
  await expect(page.locator('.breakdown')).toHaveCount(0)
  await expect(page.locator('.related a')).toContainText('林')
})

test('lesson links use the word-specific reading and the selected script', async ({ page }) => {
  const progress = newProgress()
  progress.settings.script = 'traditional'
  await page.addInitScript((data) => {
    localStorage.setItem('mandarin.progress.v1', data)
  }, exportProgress(progress))
  await page.goto('/learn?id=大')
  await page.locator('.segmented button').filter({ hasText: '大夫' }).click()
  await expect(page.locator('.word-detail .tag').first()).toContainText('dài · as in 大夫 (doctor)')
  for (const [lesson, id, form, pinyin] of [
    ['你', '尔', '爾', 'ěr'],
    ['想', '相', '相', 'xiāng'],
  ]) {
    await page.goto('/learn?id=' + lesson)
    const link = page.locator(`.related a[href="/learn?id=${encodeURIComponent(id)}"]`)
    await expect(link.locator('[lang=zh]')).toHaveText(form)
    await expect(link).toContainText(pinyin)
  }
})
