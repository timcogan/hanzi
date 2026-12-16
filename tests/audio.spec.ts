import { expect, test } from '@playwright/test'

// Bypass the offline cache to exercise actual media failure and recovery.
test.use({ serviceWorkers: 'block', locale: 'en-US' })

test('denied or unsupported microphone leaves the listening quiz available', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) },
    })
  })
  await page.goto('/tones')
  await expect(page.getByRole('heading', { name: 'Train your ear' })).toBeVisible()
  const record = page.getByRole('button', { name: 'Record my voice' })
  if (await record.count()) await record.click()
  await expect(page.getByText(/Microphone unavailable/)).toBeVisible()

  // The accessible name must also keep the answer hidden.
  const quiz = page.getByRole('button', { name: 'Play · Native speaker', exact: true })
  const response = page.waitForResponse((r) => /\/audio\/[a-z]+[1-4]\.mp3$/.test(r.url()))
  await quiz.click()
  expect((await response).ok()).toBeTruthy()
  await page.getByRole('button', { name: 'Tone 2', exact: true }).click()
  await expect(page.getByRole('button', { name: /Next sound/ })).toBeVisible()
})

test('failed clip shows a message and allows another choice', async ({ page }) => {
  await page.route('**/audio/ma1.mp3', (route) => route.abort())
  await page.goto('/tones')
  await page.getByRole('button', { name: 'Play · mā · Native speaker', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Audio could not play')
  await page.getByRole('button', { name: /má 2/ }).click()
  await expect(
    page.getByRole('button', { name: 'Play · má · Native speaker', exact: true }),
  ).toBeEnabled()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('late microphone permission cannot start recording after closing or leaving a reading', async ({
  page,
}) => {
  await page.addInitScript(() => {
    // Model a browser prompt that may resolve long after the session is over.
    const probe = {
      requested: 0,
      stopped: 0,
      started: 0,
      grant: () => {},
    }
    Object.assign(window, { probe })
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia(options: MediaStreamConstraints) {
          if (options.audio !== true || options.video) throw new Error('Unexpected media request')
          probe.requested++
          return new Promise((resolve) => {
            probe.grant = () => resolve({ getTracks: () => [{ stop: () => probe.stopped++ }] })
          })
        },
      },
    })
    Object.defineProperty(window, 'MediaRecorder', {
      value: class {
        constructor() {
          probe.started++
        }
      },
    })
  })
  await page.goto('/learn?id=好')
  const thirdTone = page.getByRole('button', { name: 'Tone practice · hǎo' })
  const fourthTone = page.getByRole('button', { name: 'Tone practice · hào' })
  await thirdTone.click()
  const record = page.getByRole('button', { name: 'Record my voice' })
  await expect(record).toBeVisible()
  expect(await page.evaluate(() => Reflect.get(window, 'probe').requested)).toBe(0)
  const actions = ['cancel', 'hide', 'close', 'switch', 'leave']
  for (const [index, action] of actions.entries()) {
    await record.click()
    const cancel = page.getByRole('button', { name: 'Cancel', exact: true })
    await expect(cancel).toBeVisible()
    await expect(page.locator('.example .audio-play').first()).toBeDisabled()
    if (action === 'cancel') await cancel.click()
    else if (action === 'close') {
      await thirdTone.click()
      await expect(record).toHaveCount(0)
      await thirdTone.click()
    } else if (action === 'switch') {
      await fourthTone.click()
      await expect(thirdTone).toHaveAttribute('aria-expanded', 'false')
      await expect(page.locator('.inline-tones')).toContainText('Start high and drop')
    } else if (action === 'hide')
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true, configurable: true })
        document.dispatchEvent(new Event('visibilitychange'))
        Reflect.deleteProperty(document, 'hidden')
      })
    else await page.getByRole('link', { name: 'Settings' }).click()
    await expect(cancel).toHaveCount(0)
    if (action !== 'leave') await expect(page.locator('.example .audio-play').first()).toBeEnabled()
    await page.evaluate(() => Reflect.get(window, 'probe').grant())
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'probe').stopped)).toBe(index + 1)
    expect(await page.evaluate(() => Reflect.get(window, 'probe').started)).toBe(0)
  }
})

test('local audio capture, analysis and replay use the real browser media pipeline', async ({
  page,
}) => {
  const sent: string[] = []
  page.on('request', (request) => {
    if (request.postDataBuffer()) sent.push(request.url())
  })
  await page.addInitScript(() => {
    const release = URL.revokeObjectURL.bind(URL)
    URL.revokeObjectURL = (url) => {
      Reflect.set(window, 'revoked', url)
      release(url)
    }
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        async getUserMedia() {
          // Supply a short, level test signal instead of requesting a real microphone.
          const context = new AudioContext()
          await context.resume()
          const destination = context.createMediaStreamDestination()
          const source = context.createOscillator()
          source.frequency.value = 185
          const gain = context.createGain()
          gain.gain.value = 0.16
          source.connect(gain).connect(destination)
          source.start(context.currentTime + 0.25)
          source.stop(context.currentTime + 0.95)
          const track = destination.stream.getAudioTracks()[0]
          Object.defineProperty(window, 'testMic', { value: track })
          return destination.stream
        },
      },
    })
  })
  await page.goto('/learn?id=山')
  const url = page.url()
  await page.getByRole('button', { name: 'Tone practice · shān' }).click()
  await expect(page).toHaveURL(url)
  await expect(page.locator('.inline-tones')).toContainText('Keep the sound steady')
  if (
    !(await page.evaluate(
      () => typeof MediaRecorder !== 'undefined' && typeof AudioContext !== 'undefined',
    ))
  ) {
    await expect(page.getByText(/Microphone unavailable/)).toBeVisible()
    return
  }
  await page.getByRole('button', { name: 'Record my voice' }).click()
  await expect(page.getByText(/Recording. Speak now/)).toBeVisible()
  await expect(page.getByText(/pitch shape looks close/)).toBeVisible({ timeout: 10000 })
  expect(await page.evaluate(() => Reflect.get(window, 'testMic').readyState)).toBe('ended')
  const audio = page.locator('audio')
  await expect(audio).toHaveAttribute('src', /^blob:/)
  await expect(audio).toHaveAttribute('disableremoteplayback', '')
  const local = await audio.getAttribute('src')
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('blob:')
  await audio.evaluate((node: HTMLAudioElement) => node.play())
  await expect
    .poll(() => audio.evaluate((node: HTMLAudioElement) => node.currentTime))
    .toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Discard recording' }).click()
  await expect(audio).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'revoked'))).toBe(local)
  expect(sent).toEqual([])
})

test('Explore opens dictionary tone practice without substituting audio or scheduling reviews', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Language EN' }).click()
  await page.getByRole('button', { name: 'Español' }).click()
  await page.getByRole('link', { name: 'Explorar', exact: true }).click()
  await page.getByRole('searchbox').fill('電')
  await page.getByRole('link', { name: /电 diàn/ }).click()
  const url = page.url()
  await page.getByRole('button', { name: 'Práctica de tonos · diàn' }).click()
  await expect(page).toHaveURL(url)
  await expect(page.locator('.inline-tones')).not.toContainText('No hay grabación aislada')
  await expect(page.locator('.tone-chart')).toContainText('Modelo ideal')
  const audio = page.waitForResponse((r) => r.url().endsWith('/audio/dian4.mp3'))
  await page.getByRole('button', { name: 'Escuchar · diàn · Voz nativa' }).click()
  expect((await audio).ok()).toBe(true)
  await page.getByRole('link', { name: 'Explorar', exact: true }).first().click()
  await page.getByRole('searchbox').fill('树')
  await page.getByRole('link', { name: /树 shù/ }).click()
  await expect(page.getByRole('button', { name: 'Escuchar · 树 · Voz nativa' })).toBeVisible()
  await page.getByRole('button', { name: 'Práctica de tonos · shù' }).click()
  await page.getByRole('link', { name: 'Comparar los cuatro tonos' }).click()
  await expect(page.getByRole('button', { name: /shù 4/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Repasar', exact: true }).click()
  await expect(page.locator('.review-empty')).toBeVisible()
  await page.locator('.review-progress > summary').click()
  await expect(page.getByRole('link', { name: 'Empezar autoevaluación' })).toHaveCount(0)
  await expect(page.locator('nav .count')).toHaveCount(0)
  await expect(page.locator('.reading-meter strong')).toHaveText('2 / 3.500')
})

test('neutral reading has a contextual example and no isolated tone score', async ({ page }) => {
  await page.goto('/learn?id=吗')
  await page.getByRole('button', { name: 'Tone practice · ma' }).click()
  await expect(page.locator('.inline-tones')).toContainText('nǐ hǎo ma')
  await expect(page.locator('.inline-tones .audio-play')).toHaveAccessibleName(/你好吗？ · Synthetic/)
  await expect(page.locator('.tone-chart')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Record my voice' })).toHaveCount(0)
})
