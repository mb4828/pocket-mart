import { expect, test } from '@playwright/test'
import { build, preview } from 'vite'

test.use({
  viewport: { width: 402, height: 874 },
  isMobile: true,
  hasTouch: true,
})

test('The GitHub Pages app resumes play offline', async ({
  page,
  context,
}, testInfo) => {
  const config = {
    base: '/pocket-mart/',
    build: { outDir: testInfo.outputPath('pages'), emptyOutDir: true },
    logLevel: 'silent',
  }
  await build(config)
  const server = await preview({
    ...config,
    preview: { host: '127.0.0.1', port: 0 },
  })

  try {
    const [url] = server.resolvedUrls.local
    const session = await context.newCDPSession(page)
    await session.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { top: 62, right: 0, bottom: 34, left: 0 },
    })
    await page.goto(url)
    await page.waitForFunction(
      () => navigator.serviceWorker.controller !== null,
    )
    await page.getByRole('link', { name: /Pocket Mart/ }).click()
    await expect(page.locator('body')).toHaveCSS('padding-bottom', '34px')
    const register = await page.locator('#pos').boundingBox()
    expect(
      page.viewportSize().height - register.y - register.height,
    ).toBeGreaterThan(34)
    const manifestUrl = new URL(
      await page.locator('link[rel="manifest"]').getAttribute('href'),
      url,
    )
    const manifest = await (await page.request.get(manifestUrl.href)).json()
    expect(new URL(manifest.start_url, manifestUrl).href).toBe(url)
    expect(new URL(manifest.scope, manifestUrl).href).toBe(url)
    expect(manifest.name).toBe('Pocket Town')
    expect(manifest.display).toBe('standalone')
    expect(manifest.icons.map((icon) => icon.sizes)).toEqual([
      '192x192',
      '512x512',
    ])
    await page.getByRole('button', { name: 'Scan Apple' }).click()
    await expect(page.locator('.paper')).toContainText('$0.85')

    await page.close()
    await context.setOffline(true)
    const reopened = await context.newPage()
    const response = await reopened.goto(url)
    expect(response.fromServiceWorker()).toBe(true)
    await reopened.getByRole('link', { name: /Pocket Eats/ }).click()
    await reopened.getByRole('button', { name: 'Rice' }).tap()
    await expect(reopened.locator('#serve')).toBeEnabled()
    await reopened.locator('#customer').evaluate((image) => image.decode())
    const trays = reopened.locator('#ingredients img')
    await expect(trays).toHaveCount(10)
    await trays.evaluateAll((images) =>
      Promise.all(images.map((image) => image.decode())),
    )
    await reopened.locator('.home').click()
    await reopened.getByRole('link', { name: /Pocket Mart/ }).click()
    await expect(reopened.locator('.paper')).toContainText('$0.85')
    await expect(reopened.locator('#belt .item')).toHaveCount(3)
    const offlineAssets = await reopened.evaluate(async () => {
      const touchIcon = document.querySelector(
        'link[rel="apple-touch-icon"]',
      ).href
      const paths = [
        '../../art/mart/p29.webp',
        '../../art/mart/store.webp',
        '../../pwa-192.png',
        '../../pwa-512.png',
        touchIcon,
      ]
      const imageWidths = await Promise.all(
        paths.map(async (path) => {
          const image = new Image()
          image.src = path
          await image.decode()
          return image.naturalWidth
        }),
      )
      const fonts = await document.fonts.load('800 18px Nunito')
      return { imageWidths, fontsLoaded: fonts.length > 0 }
    })
    expect(
      offlineAssets.imageWidths.slice(0, 2).every((width) => width > 0),
    ).toBe(true)
    expect(offlineAssets.imageWidths.slice(2)).toEqual([192, 512, 180])
    expect(offlineAssets.fontsLoaded).toBe(true)
    await reopened.getByRole('button', { name: 'Scan Milk' }).click()
    await expect(reopened.locator('.paper')).toContainText('$3.25')
  } finally {
    await server.close()
  }
})
