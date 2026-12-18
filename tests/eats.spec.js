import { test, expect } from '@playwright/test'

for (const width of [320, 390, 1024]) {
  test(`Eats shift and local progress at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 800 })
    await page.clock.install()
    await page.goto('/')
    const enter = () => page.getByRole('link', { name: /Pocket Eats/ }).click()
    await enter()
    const pans = await page
      .locator('.pan')
      .evaluateAll((elements) =>
        elements.map((el) => el.getBoundingClientRect().toJSON()),
      )
    expect(pans).toHaveLength(10)
    expect(
      pans.every(
        (pan) =>
          pan.top === pans[0].top &&
          pan.height > pan.width &&
          pan.right <= width,
      ),
    ).toBe(true)
    const ingredient = (name) => page.getByRole('button', { name, exact: true })
    const serve = page.locator('#serve')
    const ticket = page.locator('.order-item')
    await expect(serve).toBeDisabled()
    await page.locator('#help').click()
    await ingredient('Back to work').click()
    const initial = await ticket.allTextContents()
    const wrong = initial.includes('Beans') ? 'Rice' : 'Beans'
    await ingredient(wrong).click()
    await serve.click()
    await expect(page.locator('#message')).toContainText('Remove ' + wrong)
    await page.locator('#clear').click()
    await expect(serve).toBeDisabled()
    await ingredient(initial[0]).click()
    await page.locator('.home').click()
    await enter()
    await expect(ticket).toHaveText(initial)
    await expect(ingredient(initial[0])).toHaveAttribute('aria-pressed', 'true')
    await ingredient(initial[0]).click()
    await expect(serve).toBeDisabled()
    for (let i = 0; i < 5; i++) {
      const order = await ticket.allTextContents()
      expect(order.length).toBe(3 + Math.floor(i / 2))
      const meat = order[1]
      await ingredient(meat).click()
      for (const name of order.filter((name) => name !== meat))
        await ingredient(name).click()
      await expect(serve).toBeDisabled()
      await page.clock.fastForward(2000)
      await page.getByRole('button', { name: /^Flip/ }).click()
      await page.clock.fastForward(2000)
      await page.getByRole('button', { name: /^Add ·/ }).click()
      await expect(ingredient(meat)).toHaveAttribute('aria-pressed', 'true')
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await serve.click()
      await expect(page.locator('#stats')).toContainText(100 * i + 80 + ' pts')
      await page.reload()
      if (i === 4)
        await expect(page.locator('#ticket')).toContainText(
          '4 / 5 perfect bowls',
        )
      await serve.click()
    }
    await expect(page.locator('#stats')).toContainText('Shift 2')
    await expect(ticket).toHaveCount(4)
  })
}

test('Grill portions survive reload, serving and clearing a bowl', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/games/eats/')
  const tray = (name) => page.getByRole('button', { name, exact: true })
  const grill = (i) => page.locator('.grate').nth(i)
  const [base, meat, topping] = await page
    .locator('.order-item')
    .allTextContents()
  await tray(meat).click()
  await tray(meat).click()
  await tray('Steak').click()
  await tray('Chicken').click()
  await expect(grill(0)).toBeDisabled()
  await expect(page.locator('.discard:visible')).toHaveCount(4)
  await tray('Chicken').click()
  await expect(page.locator('#message')).toContainText('Grill full')
  await page.clock.fastForward(60000)
  await page.reload()
  await expect(grill(0)).toHaveText('Flip')
  await grill(0).click()
  await expect(grill(0)).toBeDisabled()
  await grill(1).click()
  await page.clock.fastForward(2000)
  await page.reload()
  await grill(0).click()
  await expect(grill(1)).toHaveText('Ready')
  await tray(base).click()
  await tray(topping).click()
  await grill(2).click()
  await tray('Serve').click()
  await tray('Next customer').click()
  await expect(grill(1)).toHaveText('Add')
  await expect(grill(3)).toHaveText('Flip')
  await tray('Rice').click()
  await tray('Clear').click()
  await expect(page.locator('.discard:visible')).toHaveCount(3)
  await page.locator('.discard').nth(3).click()
  await expect(grill(3)).toHaveAccessibleName('Empty grill 4')
  await grill(1).click()
  await expect(page.locator('#bowl')).toHaveAccessibleName('Bowl with ' + meat)
})

for (const touch of [false, true]) {
  test(
    'Drag ingredients and grill meat with ' + (touch ? 'touch' : 'mouse'),
    async ({ browser }) => {
      const page = await browser.newPage({
        hasTouch: touch,
        isMobile: touch,
        viewport: touch
          ? { width: 320, height: 568 }
          : { width: 1280, height: 800 },
      })
      await page.clock.install()
      await page.goto('/games/eats/')
      const session = await page.context().newCDPSession(page)
      async function center(locator) {
        const { x, y, width, height } = await locator.boundingBox()
        return { x: x + width / 2, y: y + height / 2 }
      }
      async function drag(source, target) {
        if (!touch) return source.dragTo(target)
        const send = (type, touchPoints) =>
          session.send('Input.dispatchTouchEvent', { type, touchPoints })
        await send('touchStart', [await center(source)])
        await send('touchMove', [await center(target)])
        await send('touchEnd', [])
      }
      const tray = (name) => page.getByRole('button', { name, exact: true })
      const bowl = page.locator('#bowl')
      const spot = page.locator('.grate').nth(2)
      await drag(tray('Rice'), spot)
      await drag(tray('Steak'), bowl)
      await expect(bowl).toHaveAccessibleName('Empty bowl')
      await expect(page.locator('.discard:visible')).toHaveCount(0)
      await drag(tray('Chicken'), spot)
      await expect(spot).toHaveAccessibleName(/Chicken/)
      await drag(tray('Steak'), spot)
      await expect(page.locator('.discard:visible')).toHaveCount(1)
      await drag(tray('Rice'), bowl)
      await expect(bowl).toHaveAccessibleName('Bowl with Rice')
      await page.clock.fastForward(2000)
      await drag(spot, bowl)
      await expect(spot).toHaveText('Flip')
      await spot.click()
      await page.clock.fastForward(2000)
      await drag(spot, tray('Rice'))
      await expect(spot).toHaveText('Add')
      await drag(spot, bowl)
      await expect(bowl).toHaveAccessibleName('Bowl with Rice, Chicken')
      await expect(spot).toHaveAccessibleName('Empty grill 3')
      await page.close()
    },
  )
}
