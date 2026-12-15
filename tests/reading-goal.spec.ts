import { expect, test } from '@playwright/test'
import { studyOrder } from '../src/data/commonIds'
import { day } from '../src/engine'

test('Hanzi keeps its icon and credits Tim only in About in both languages', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Hanzi · 汉字')
  const brand = page.locator('header .brand')
  await expect(brand).toHaveAccessibleName('Hanzi')
  const icon = brand.locator('img')
  await expect(icon).toHaveAttribute('src', '/mandarin.png')
  await expect(icon).toBeVisible()
  await expect.poll(() => icon.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await expect(page.locator('body')).not.toContainText('From characters to conversations')
  const credit = page.locator('a[href="https://tim.cogan.dev"]')
  await expect(credit).toHaveCount(0)
  await page.getByRole('link', { name: 'About Hanzi' }).click()
  await expect(page.locator('main').getByRole('link', { name: 'A project by Tim' })).toHaveAttribute(
    'href',
    'https://tim.cogan.dev',
  )
  await page.getByRole('button', { name: 'Language EN' }).click()
  await page.getByRole('button', { name: 'Español' }).click()
  await expect(page.getByRole('heading', { name: 'Acerca de Hanzi' })).toBeVisible()
  await expect(brand).toHaveAccessibleName('Hanzi')
  await expect(page.locator('body')).not.toContainText('De los caracteres a las conversaciones')
  await expect(credit).toHaveText('Un proyecto de Tim')
  await expect(page.locator('footer')).not.toContainText('Tim')
})

test('Spanish reading goal counts distinct lesson views, independently of practice', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Language EN' }).click()
  await page.getByRole('button', { name: 'Español' }).click()
  await page.getByRole('link', { name: /Ver progreso/ }).click()
  await expect(page.locator('.review-progress')).toHaveJSProperty('open', true)
  await expect(page.getByRole('heading', { name: 'Caracteres aprendidos' })).toBeVisible()
  const learned = page.locator('.reading-meter strong')
  await expect(learned).toHaveText('0 / 3.500')
  await page.getByText('¿Por qué 3.500 caracteres?').click()
  await expect(page.getByText(/Puedes leer textos sencillos/)).toBeVisible()
  await page.getByRole('button', { name: 'Editar meta de caracteres' }).click()
  await page.getByLabel('Caracteres que quieres aprender').fill('250')
  await page.getByRole('button', { name: 'Guardar', exact: true }).click()
  await page.reload()
  await expect(learned).toHaveText('0 / 250')
  await expect(page.locator('.today-metrics')).toHaveCount(0)
  await expect(
    page.getByText(/Caracteres retenidos|Practicados ·|Repasos pendientes ·|Historial de práctica/),
  ).toHaveCount(0)
  await page.getByRole('link', { name: 'Explorar la lista' }).click()
  await expect(page.getByRole('status')).toHaveText('3.500 caracteres')
  const range = page.getByRole('combobox', { name: 'Intervalo de caracteres' })
  const glyphs = page.locator('.common-entry .brush')
  await expect(range.locator('option')).toHaveCount(117)
  await expect(range.locator('option:checked')).toHaveText('1–30')
  await expect(glyphs).toHaveText(studyOrder.slice(0, 30))
  await range.selectOption('117')
  await expect(range.locator('option:checked')).toHaveText('3.481–3.500')
  await expect(glyphs).toHaveText(studyOrder.slice(-20))
  await expect(page.getByRole('button', { name: 'Siguientes caracteres' })).toBeDisabled()
  await page.getByRole('button', { name: 'Caracteres anteriores' }).click()
  await expect(glyphs).toHaveText(studyOrder.slice(3450, 3480))

  const progress = page.getByRole('combobox', { name: 'Progreso' })
  await progress.selectOption('new')
  await expect(range).toHaveValue('1')
  await expect(glyphs).toHaveText(studyOrder.slice(0, 30))
  await progress.selectOption('learned')
  await expect(page.getByRole('status')).toHaveText('0 resultados')
  await expect(range).toHaveCount(0)
  await expect(glyphs).toHaveCount(0)
  await progress.selectOption('')
  await page.getByRole('searchbox').fill('龍')
  await expect(page.locator('.common-entry .brush')).toHaveText('龙')
  await expect(page.locator('.common-entry')).toContainText('Inglés')
  await page.getByRole('button', { name: 'Añadir al repaso' }).click()
  await page.getByRole('link', { name: 'En la cola de repaso' }).click()
  await page.locator('.review-progress > summary').click()
  await expect(learned).toHaveText('0 / 250')
  await expect(page.locator('nav .count')).toHaveCount(0)
  await page.getByRole('link', { name: 'Empezar autoevaluación' }).click()
  await expect(page.locator('.challenge .brush')).toHaveText('龙')
  await page.getByRole('button', { name: 'Ver respuesta' }).click()
  await expect(page.locator('.challenge')).toContainText('lóng')
  await page.getByRole('button', { name: 'Bien' }).click()
  await page.goto('/review#progress')
  await expect(learned).toHaveText('0 / 250')
  const now = Date.now()
  await page.clock.setFixedTime(now + day + 60_000)
  await page.goto('/review?due')
  await page.getByRole('button', { name: 'Ver respuesta' }).click()
  await page.getByRole('button', { name: 'Bien' }).click()
  await page.locator('nav a[href="/review"]').click()
  await page.locator('.review-progress > summary').click()
  await expect(learned).toHaveText('0 / 250')
  for (const route of ['/learn?id=龙', '/hanzi?id=龙']) {
    await page.goto(route)
    await expect(page.locator('.dictionary-detail .brush')).toHaveText('龙')
    await page.getByRole('link', { name: 'Aprender', exact: true }).click()
    await expect(learned).toHaveText('1 / 250')
  }
  await page.reload()
  await expect(learned).toHaveText('1 / 250')
})

test('dictionary practice supports variants and pinyin without counting lesson views', async ({
  page,
}) => {
  await page.goto('/hanzi')
  await page.getByRole('link', { name: 'Filter by progress' }).click()
  await page.getByRole('searchbox').fill('fa4')
  await expect(page.locator('.common-entry').filter({ hasText: '發' })).toContainText('fā · fà')
  await page.getByRole('searchbox').fill('dian4')
  const card = page.locator('.common-entry').filter({ has: page.locator('.brush', { hasText: '电' }) })
  await expect(card).toContainText('diàn')
  await expect(card.getByRole('link', { name: 'Practice' })).toHaveCount(0)
  await page.goto('/practice?common&id=电')
  await expect(page.locator('.challenge')).not.toContainText('electricity')
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect(page.locator('.challenge')).toContainText('electricity')
  await page.getByRole('button', { name: 'Good' }).click()
  await page.getByRole('link', { name: 'Explore the list' }).click()
  await expect(page.getByRole('link', { name: /Practice/ })).toHaveCount(0)
  await page.goto('/practice?common')
  await expect(page.locator('.challenge .brush')).toHaveText('木')
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: 'Show answer' }).click()
    await page.getByRole('button', { name: 'Good' }).click()
  }
  await expect(page.getByText('Session complete')).toBeVisible()
  await page.goto('/review#progress')
  await expect(page.locator('.reading-meter strong')).toHaveText('0 / 3,500')
  await page.goto('/learn?id=木')
  await expect(page.locator('body')).not.toContainText('AI-assisted course draft')
})

test('a failed dictionary load keeps the course open without rating a missing card', async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({ baseURL, serviceWorkers: 'block' })
  try {
    await ctx.route('**/assets/common-*.js', (route) => route.abort())
    const page = await ctx.newPage()
    await page.goto('/practice?common&id=电')
    await expect(page.getByRole('alert')).toContainText('dictionary could not load')
    await expect(page.getByRole('button', { name: 'Good' })).toHaveCount(0)
    await page.getByRole('link', { name: 'Learn', exact: true }).click()
    await expect(page.locator('.reading-summary strong')).toHaveText('0 / 3,500')
  } finally {
    await ctx.close()
  }
})
