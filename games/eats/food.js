export const names = [
  'Rice',
  'Beans',
  'Chicken',
  'Steak',
  'Lettuce',
  'Corn',
  'Salsa',
  'Cheese',
  'Guac',
  'Onion',
]

// Overlap the rows slightly, painting from the back of the bowl forward.
function drawFood(ctx, items, sprites) {
  const rows = items.length <= 2 ? 1 : items.length <= 6 ? 2 : 3
  let offset = 0
  for (let row = 0; row < rows; row++) {
    const count = Math.ceil((items.length - offset) / (rows - row))
    const spacing = Math.min(46, 91 / count)
    const width = Math.min(84, spacing * 1.4, 90 / rows + 6)
    const height = Math.min(width * 0.49, 36 / rows + 5)
    const bottom = 39 - (rows - row - 1) * (24 / rows)
    for (let i = 0; i < count; i++) {
      const image = sprites.get(items[offset++])
      if (!image.complete || !image.naturalWidth) continue
      const dx = (i - (count - 1) / 2) * spacing
      const y = bottom - height - 5 * (dx / 40) ** 2
      ctx.drawImage(image, 75 + dx - width / 2, y, width, height)
    }
  }
}

export function fillBowl(canvas, items, sprites) {
  const ctx = canvas.getContext('2d')
  // Preserve the pixel steps on the bowl while drawing higher resolution food.
  const scale = canvas.width / 150
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.imageSmoothingQuality = 'high'
  ctx.clearRect(0, 0, 150, 78)
  const band = (y, rx, ry, color) => {
    ctx.fillStyle = color
    for (let row = -ry; row <= ry; row++) {
      const w = Math.round(rx * Math.sqrt(1 - (row / ry) ** 2))
      ctx.fillRect(75 - w, y + row, 2 * w, 1)
    }
  }
  band(66, 54, 8, '#88463270')
  const ink = '#40263a'
  for (let i = 0; i <= 30; i++)
    band(53 - i, 39 + Math.round(21 * Math.sqrt(i / 30)), 17, ink)
  for (let i = 0; i <= 27; i++)
    band(
      51 - i,
      38 + Math.round(19 * Math.sqrt(i / 27)),
      16,
      i < 4 ? '#aa6052' : i < 14 ? '#df7043' : i < 18 ? '#fff0ba' : '#fb9054',
    )
  band(25, 60, 22, ink)
  band(25, 58, 20, '#fff6d8')
  band(25, 54, 17, '#b97b5a')
  band(27, 53, 15, '#f1cd94')
  drawFood(ctx, items, sprites)
  canvas.setAttribute(
    'aria-label',
    items.length ? 'Bowl with ' + items.join(', ') : 'Empty bowl',
  )
}
