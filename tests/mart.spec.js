import { test, expect } from '@playwright/test'
for (const width of [320, 390, 800, 1024, 1440]) {
  test('Full shift at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/games/mart/')
    const press = (a) => page.locator('#pos [data-action="' + a + '"]').click()
    const checkDrag = async (selector, destination) => {
      const slip = page.locator(selector)
      const target = page.locator(destination)
      await slip.dragTo(page.locator('#store'))
      await expect(slip).toBeVisible()
      await slip.dragTo(target)
      await expect(slip).toHaveCount(0)
    }
    const fits = async () => {
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            ['#pos', '#display', '#belt', '.paper'].every(
              (q) =>
                document.querySelector(q).scrollWidth <=
                document.querySelector(q).clientWidth + 1,
            ),
        ),
      ).toBeTruthy()
    }
    await page.waitForSelector('.item')
    await page.evaluate(() => document.fonts.ready)
    await fits()
    await page.locator('#help').click()
    await page.getByText('Back to work').click()
    await page.locator('.item').first().dragTo(page.locator('#glass'))
    await expect(page.locator('.item')).toHaveCount(3)
    await expect(page.getByRole('button', { name: 'Checkout' })).toHaveCount(0)
    await page.reload()
    await expect(page.locator('.item')).toHaveCount(3)
    for (let i = 0; i < 5; i++) {
      await page.locator('.item').first().waitFor()
      while (await page.locator('.item').count())
        await page.locator('.item').first().click()
      await fits()
      const listedItems = page.locator('.receipt-items .row')
      const scannedItems = await listedItems.allTextContents()
      const scannedTotal = await page.locator('#display strong').innerText()
      const totals = page.locator('.receipt-totals .row')
      await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible()
      await press('checkout')
      await expect(listedItems).toHaveText(scannedItems)
      await expect(totals.nth(0).locator('b')).toHaveText(scannedTotal)
      await expect(totals.nth(1).locator('b')).toHaveText('$0.00')
      await expect(totals.nth(2).locator('b')).toHaveText(scannedTotal)
      if ([1, 3, 4].includes(i)) {
        await fits()
        await checkDrag('#belt .coupon', '#scanner')
        await expect(listedItems).toHaveText(scannedItems)
        await expect(totals.nth(1).locator('b')).toHaveText(/^−\$/)
        await expect(totals.nth(2).locator('b')).not.toHaveText(scannedTotal)
      }
      await fits()
      if (i % 2 === 0) {
        if (i === 0) {
          await press('card')
          await expect(page.locator('.error')).toBeVisible()
        }
        const laneHeight = async () =>
          (await page.locator('#shop').boundingBox()).height
        const beforeCash = await laneHeight()
        await press('cash')
        if (width > 760) expect(await laneHeight()).toBe(beforeCash)
        await fits()
        if (!i) {
          await press(1)
          await press('give')
          await expect(page.locator('.error')).toBeVisible()
          if (width > 760) expect(await laneHeight()).toBe(beforeCash)
          await page.getByRole('button', { name: 'Return 1¢ to drawer' }).click()
        }
        let cents = Math.round(
          Number((await page.locator('#display strong').innerText()).slice(1)) *
            100,
        )
        for (const v of [2000, 1000, 500, 100, 25, 10, 5, 1]) {
          while (cents >= v) {
            await press(v)
            cents -= v
          }
        }
        await fits()
        await press('give')
      } else {
        const scanner = await page.locator('#scanner').boundingBox()
        await press('card')
        const reader = await page.locator('#reader').boundingBox()
        expect(reader.width).toBe(scanner.width)
        await fits()
        const card = page.locator('#belt .card')
        const digits = await card.locator('strong').innerText()
        expect(digits).toMatch(/^•••• [0-9]{4}$/)
        await expect(page.locator('.paper')).toContainText(digits)
        const color = await card.evaluate(
          (el) => getComputedStyle(el).backgroundColor,
        )
        await page.reload()
        await expect(card).toHaveCSS('background-color', color)
        await expect(card.locator('strong')).toHaveText(digits)
        await checkDrag('#belt .card', '#reader')
      }
      await fits()
      await press('next')
    }
    await expect(page.locator('#stats')).toContainText('Shift 2')
  })
}

for (const gesture of ['tap', 'drag'])
  test('Mobile touch checkout by ' + gesture, async ({ browser }) => {
    const page = await browser.newPage({
      viewport:
        gesture === 'tap'
          ? { width: 320, height: 568 }
          : { width: 375, height: 667 },
      hasTouch: true,
      isMobile: true,
    })
    await page.goto('/games/mart/')
    await page.waitForSelector('.item', { timeout: 3000 })
    await page.evaluate(() => document.fonts.ready)
    const fitsScreen = async () => {
      const { width, height } = page.viewportSize()
      const pageSize = await page.evaluate(() => ({
        height: document.documentElement.scrollHeight,
        width: document.documentElement.scrollWidth,
      }))
      expect(pageSize.height).toBeLessThanOrEqual(height)
      expect(pageSize.width).toBeLessThanOrEqual(width)
      const primary = page.locator('#pos > .primary')
      if (await primary.count()) {
        const { y, height: buttonHeight } = await primary.boundingBox()
        expect(height - y - buttonHeight).toBeGreaterThanOrEqual(0)
        expect(height - y - buttonHeight).toBeLessThanOrEqual(20)
      }
    }
    await fitsScreen()
    await expect(page.getByRole('button', { name: 'Checkout' })).toHaveCount(0)
    await expect(page.locator('html')).toHaveCSS('overflow-x', 'hidden')
    await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden')
    if (gesture === 'drag') {
      await page.setViewportSize({ width: 375, height: 812 })
      await fitsScreen()
      await page.setViewportSize({ width: 375, height: 667 })
    }
    expect(
      await page.evaluate(() =>
        Array.from(document.images).every((i) => i.naturalWidth > 0),
      ),
    ).toBeTruthy()
    for (let i = 0; i < 4; i++) await page.locator('.item').first().tap()
    await fitsScreen()
    await page.locator('.primary').tap()
    await expect(page.locator('.receipt-items .row')).toHaveCount(4)
    const receiptTotal = page.locator('.receipt-totals .row').last()
    await expect(receiptTotal).toBeInViewport({ ratio: 1 })
    await page.locator('[data-action=cash]').tap()
    await fitsScreen()
    await expect(receiptTotal).toBeInViewport({ ratio: 1 })
    if (gesture === 'tap') {
      const receiptPrint = page.locator('.receipt-print')
      const firstItem = page.locator('.receipt-items .row').first()
      await firstItem.scrollIntoViewIfNeeded()
      await expect(firstItem).toBeInViewport({ ratio: 1 })
      await receiptPrint.evaluate((el) => { el.scrollTop = 0 })
      await expect(receiptTotal).toBeInViewport({ ratio: 1 })
    }
    await page.locator('[data-action="1"]').tap()
    await page.locator('[data-action=give]').tap()
    await expect(page.getByRole('alert')).toHaveText('Still short. Try again!')
    await expect(receiptTotal).toBeInViewport({ ratio: 1 })
    await fitsScreen()
    if (gesture === 'tap') {
      await page.setViewportSize({ width: 320, height: 480 })
      await fitsScreen()
      const receipt = page.locator('.receipt')
      await expect(receipt).toHaveCSS('scrollbar-width', 'none')
      expect(await receipt.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
      await receipt.locator('.drawer button').last().scrollIntoViewIfNeeded()
      await expect(page.locator('[data-action=give]')).toBeInViewport()
      await page.setViewportSize({ width: 320, height: 568 })
    }
    await page.getByRole('button', { name: 'Return 1¢ to drawer' }).tap()
    for (const v of [500, 100, 100, 100, 100, 25, 25, 25])
      await page.locator('[data-action="' + v + '"]').tap()
    await page.locator('.primary').tap()
    await expect(page.locator('#display')).toHaveText('Points earned+120')
    await expect(page.locator('.receipt-items .row')).toHaveCount(4)
    await expect(page.locator('.receipt-details')).toHaveCount(0)
    await expect(page.locator('#belt .paid-change img')).toHaveCount(8)
    await expect(page.locator('#belt [data-return]')).toHaveCount(0)
    await fitsScreen()

    await page.locator('[data-action=next]').tap()
    await page.locator('.item').first().waitFor()
    while (await page.locator('.item').count())
      await page.locator('.item').first().tap()
    await page.locator('[data-action=checkout]').tap()
    const session = await page.context().newCDPSession(page)
    const scannerFinish = await page.locator('#scanner').evaluate((scanner) => {
      const housing = getComputedStyle(scanner)
      const glass = getComputedStyle(scanner.querySelector('#glass'))
      const led = getComputedStyle(scanner.querySelector('.led'))
      return {
        padding: housing.padding,
        bevel: housing.boxShadow,
        width: glass.width,
        height: glass.height,
        reflection: glass.backgroundImage,
        rim: glass.borderWidth,
        lightColor: led.backgroundColor,
        lightWidth: led.width,
        lightBottom: led.bottom,
      }
    })
    const checkReader = async () => {
      const screen = page.locator('.reader-screen')
      await expect(screen).toHaveCSS(
        'background-color',
        'rgb(117, 255, 156)',
      )
      await expect(screen).toHaveCSS('background-image', scannerFinish.reflection)
      await expect(screen).toHaveCSS('border-width', scannerFinish.rim)
      await expect(screen).toHaveCSS('width', scannerFinish.width)
      await expect(screen).toHaveCSS('height', scannerFinish.height)
      await expect(page.locator('#reader')).toHaveCSS('padding', scannerFinish.padding)
      await expect(page.locator('#reader')).toHaveCSS('box-shadow', scannerFinish.bevel)
      await expect(page.locator('#reader')).toHaveCSS(
        'background-color',
        'rgb(180, 184, 198)',
      )
      await expect(page.locator('#reader')).toHaveCSS('outline-style', 'none')
      const indicator = page.locator('#reader .led')
      await expect(indicator).toHaveCSS('background-image', 'none')
      await expect(indicator).toHaveCSS('background-color', scannerFinish.lightColor)
      await expect(indicator).toHaveCSS('width', scannerFinish.lightWidth)
      await expect(indicator).toHaveCSS('bottom', scannerFinish.lightBottom)
    }
    for (const destination of ['#scanner', '#reader']) {
      await fitsScreen()
      const slip = page.locator('#belt .slip')
      if (gesture === 'tap') {
        await slip.tap()
      } else {
        const target = page.locator(destination)
        const center = async (el) => {
          const { x, y, width, height } = await el.boundingBox()
          return { x: x + width / 2, y: y + height / 2 }
        }
        const touch = (type, touchPoints) =>
          session.send('Input.dispatchTouchEvent', { type, touchPoints })
        await touch('touchStart', [await center(slip)])
        await touch('touchMove', [await center(target)])
        await expect(target).toHaveClass('over')
        if (destination === '#reader') {
          await checkReader()
        } else {
          await expect(target).toHaveCSS('background-color', 'rgb(180, 184, 198)')
          await expect(target).toHaveCSS('outline-style', 'none')
          await expect(target.locator('#glass i')).toHaveCSS(
            'background-color',
            'rgb(171, 255, 206)',
          )
        }
        await touch('touchEnd', [])
      }
      await expect(page.locator('#shop > .scan-animation.slip')).toBeVisible()
      await expect(slip).toHaveCount(0)
      if (destination === '#scanner') {
        const line = page.locator('#glass i')
        const [red, green] = await line.evaluate((el) =>
          getComputedStyle(el).backgroundColor.match(/\d+/g).map(Number),
        )
        expect(green).toBeGreaterThan(red)
        await expect(line).toHaveCSS('background-color', 'rgb(255, 128, 117)')
        await page.locator('[data-action=card]').tap()
      } else {
        await checkReader()
        await expect(page.locator('#reader')).toBeHidden()
        await expect(page.locator('#scanner')).toBeVisible()
      }
    }
    await expect(page.locator('#display span')).toHaveText('Points earned')
    await expect(page.locator('#display strong')).toHaveText(/^\+\d+$/)
  })

test('Customers enter from the left and take their change as they leave', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/games/mart/')
  await page.evaluate(() => {
    const order = JSON.parse(localStorage.getItem('mart-v1'))
    Object.assign(order, {
      step: 'done', scans: order.items, bonus: 140,
      change: [500, 100, 100, 100, 100, 25, 25, 25],
    })
    localStorage.setItem('mart-v1', JSON.stringify(order))
  })
  await page.reload()

  const departure = await page
    .getByRole('button', { name: 'Next customer' })
    .evaluate(async (button) => {
      const portrait = document.querySelector('#customer img')
      const change = document.querySelector('#belt .paid-change')
      for (const animation of portrait.getAnimations()) animation.finish()
      button.click()
      const [exit] = portrait.getAnimations()
      const [handoff] = change.getAnimations()
      await Promise.all([exit.ready, handoff.ready])
      const startedTogether = exit.startTime === handoff.startTime
      const sameDuration = exit.effect.getTiming().duration === handoff.effect.getTiming().duration
      const lastFrame = handoff.effect.getKeyframes().at(-1)
      exit.pause()
      exit.currentTime = Number(exit.effect.getTiming().duration) - 1
      const offscreen =
        portrait.getBoundingClientRect().left >=
        document.querySelector('#store').getBoundingClientRect().right
      exit.finish()
      handoff.finish()
      return { offscreen, startedTogether, sameDuration, opacity: lastFrame.opacity }
    })
  expect(departure).toEqual({ offscreen: true, startedTogether: true, sameDuration: true, opacity: '0' })

  const enteredFromLeft = await page.getByAltText('Customer 2').evaluate((portrait) => {
    const [entrance] = portrait.getAnimations()
    entrance.pause()
    entrance.currentTime = 0
    const offscreen =
      portrait.getBoundingClientRect().right <=
      document.querySelector('#store').getBoundingClientRect().left
    return offscreen
  })
  expect(enteredFromLeft).toBe(true)
  const groceries = page.locator('#belt .item').first()
  await expect(groceries).toBeHidden()
  await expect(page.locator('#belt .paid-change')).toHaveCount(0)
  await page.getByAltText('Customer 2').evaluate((portrait) => {
    portrait.getAnimations()[0].finish()
  })
  await expect(groceries).toBeVisible()
})

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`Next shift with reduced motion set to ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/games/mart/')
    await page.evaluate(() => {
      const order = JSON.parse(localStorage.getItem('mart-v1'))
      Object.assign(order, { index: 4, step: 'done', scans: order.items, bonus: 140 })
      localStorage.setItem('mart-v1', JSON.stringify(order))
    })
    await page.reload()
    const nextShift = page.getByRole('button', { name: 'Next shift' })
    const nightfall = page.locator('#nightfall')
    await expect(nightfall).toBeHidden()
    if (reducedMotion === 'no-preference') {
      await nextShift.click()
      await expect(nightfall).toBeVisible()
      await expect(nextShift).toBeDisabled()
      await expect(nightfall).toHaveCSS('opacity', '1')
    } else {
      const advancedImmediately = await nextShift.evaluate((button) => {
        button.click()
        return document.querySelector('#stats').textContent.includes('Shift 2') &&
          document.querySelector('#belt .item').getBoundingClientRect().width > 0
      })
      expect(advancedImmediately).toBe(true)
    }
    await expect(page.locator('#stats')).toContainText('Shift 2')
    await expect(nightfall).toBeHidden()
    await expect(page.locator('.item').first()).toBeVisible()
    await expect(page.getByRole('status')).toHaveText('Shift 2 started.')
  })
}

test('All eight cash sprites load in the drawer and on the belt', async ({
  page,
}) => {
  await page.goto('/games/mart/')
  for (let i = 0; i < 4; i++) await page.locator('.item').first().click()
  await page.locator('[data-action=checkout]').click()
  await page.locator('[data-action=cash]').click()
  await expect(page.locator('.paper.cash + .drawer')).toBeVisible()
  for (const name of ['$20', '$10', '$5', '$1', '25¢', '10¢', '5¢', '1¢']) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.locator('.pile img').last()).toHaveAttribute('alt', name)
  }
  for (const selector of ['.drawer img', '.pile img']) {
    const sprites = page.locator(selector)
    await expect(sprites).toHaveCount(8)
    await sprites.evaluateAll((images) =>
      Promise.all(images.map((image) => image.decode())),
    )
  }
  const counted = page.locator('.row').filter({ hasText: 'Counted' })
  await page.locator('[data-action="25"]').click()
  await page.getByRole('button', { name: 'Return $20 to drawer' }).click()
  await expect(counted).toContainText('$16.66')
  await page
    .getByRole('button', { name: 'Return 25¢ to drawer' })
    .first()
    .click()
  await expect(counted).toContainText('$16.41')
  await page.getByRole('button', { name: 'Return 25¢ to drawer' }).click()
  await expect(counted).toContainText('$16.16')
  await expect(page.locator('.pile img')).toHaveCount(6)
  while (await page.locator('.pile button').count()) {
    await page.locator('.pile button').last().click()
  }
  await expect(page.locator('.pile')).toHaveCount(0)
})

test('Two shifts cover all ten shoppers and all groceries scan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/games/mart/')
  await page.waitForSelector('.item')
  const portraits = new Set()
  let nextProductId = 0
  for (let n = 0; n < 10; n++) {
    const items = Array.from({ length: n < 2 ? 5 : 4 }, () => nextProductId++)
    await page.evaluate(({ n, items }) => {
      const order = JSON.parse(localStorage.getItem('mart-v1'))
      order.shift = 1 + Math.floor(n / 5)
      order.index = n % 5
      order.items = items
      order.scans = []
      order.step = 'scan'
      localStorage.setItem('mart-v1', JSON.stringify(order))
    }, { n, items })
    await page.reload()
    await page.waitForSelector('.item')
    await page
      .locator('#customer img, .item img')
      .evaluateAll((images) => Promise.all(images.map((img) => img.decode())))
    portraits.add(await page.locator('#customer img').getAttribute('src'))
    if (n === 0) {
      const sprite = page.locator('.item:nth-child(3) img')
      const { width } = await sprite.boundingBox()
      await page.locator('.item').last().click()
      expect((await sprite.boundingBox()).width).toBeCloseTo(width)
    }
    while (await page.locator('.item').count()) await page.locator('.item').first().click()
    await expect(page.locator('.paper .row')).toHaveCount(items.length)
    await expect(page.locator('#display strong')).toHaveText(/^\$\d+\.\d{2}$/)
    await expect(page.locator('.paper')).not.toContainText('undefined')
    if (n === 0) {
      await page.setViewportSize({ width: 320, height: 568 })
      await page.getByRole('button', { name: 'Checkout' }).click()
      await expect(page.locator('.receipt-items .row')).toHaveCount(5)
      await expect(page.locator('.receipt-totals .row').last()).toBeInViewport({ ratio: 1 })
      await page.setViewportSize({ width: 320, height: 800 })
    }
  }
  expect(portraits.size).toBe(10)
})
