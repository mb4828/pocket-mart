import '../shared/app.js'
import './style.css'

const ink = '#382939',
  cream = '#fff5d4'
function brush(canvas) {
  const ctx = canvas.getContext('2d')
  return (x, y, w, h, color = ink) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
}

function tree(draw, x, y) {
  draw(x - 4, y - 21, 8, 22)
  draw(x - 2, y - 20, 4, 20, '#975447')
  for (const [dx, dy, w] of [
    [-12, -29, 25],
    [-16, -36, 32],
    [-13, -42, 26],
    [-8, -46, 16],
  ]) {
    draw(x + dx, y + dy, w, 13)
    draw(x + dx + 2, y + dy + 2, w - 4, 9, '#328060')
  }
  for (const [dx, dy, w] of [
    [-14, -34, 24],
    [-11, -40, 22],
    [-6, -44, 12],
  ]) {
    draw(x + dx, y + dy, w, 9, '#71bf54')
    draw(x + dx + 1, y + dy, w / 2, 3, '#b5de57')
  }
  for (const [dx, dy] of [
    [-7, -32],
    [4, -37],
    [7, -28],
  ]) {
    draw(x + dx, y + dy, 4, 4, '#c54432')
    draw(x + dx, y + dy, 3, 2, '#ff9850')
  }
}

function storefront(canvas, eats) {
  const d = brush(canvas)
  const red = eats ? '#179a85' : '#ee5043',
    dark = eats ? '#166459' : '#b43242',
    light = eats ? '#62dec0' : '#ff9570'
  d(3, 94, 150, 4, '#46344344')
  d(12, 98, 132, 2, '#46344344')
  tree(d, 16, 92)
  tree(d, 139, 92)
  d(21, 22, 114, 74)
  d(23, 24, 110, 70, '#ce7747')
  d(23, 26, 110, 58, '#ffc574')
  for (let i = 0; i < 8; i++)
    for (let x = 24 + (i % 2) * 5; x < 128; x += 11)
      d(x, 49 + i * 5, 8, 1, '#e89652')
  d(17, 17, 122, 12)
  d(19, 19, 118, 7, red)
  d(19, 20, 118, 2, light)
  d(19, 24, 118, 3, dark)
  d(31, 7, 94, 27)
  d(34, 4, 88, 31)
  d(33, 9, 90, 22, cream)
  d(36, 6, 84, 27, cream)
  d(34, 29, 88, 2, '#efbd81')
  for (const x of [36, 118]) d(x, 17, 2, 3, red)
  for (const x of [28, 94, 62]) {
    const door = x === 62
    d(x, 50, 32, door ? 46 : 36)
    d(x + 2, 52, 28, door ? 42 : 32, '#875043')
    d(x + 3, 53, 26, door ? 35 : 27, '#427186')
    d(x + 3, 60, 26, door ? 28 : 20, '#73bacb')
    for (let i = 0; i < 13; i++) {
      d(x + 3 + i, 72 - i, 5, 1, '#afe7e3')
      d(x + 11 + i, 72 - i, 2, 1, '#afe7e3')
    }
    if (door) {
      d(77, 53, 2, 41)
      d(73, 74, 2, 7, cream)
      d(81, 74, 2, 7, cream)
      d(60, 92, 36, 4)
      d(62, 93, 32, 2, '#f5d6a7')
    } else {
      for (let i = 0; i < 5; i++) {
        const h = [5, 7, 4, 6, 5][i]
        d(x + 4 + i * 5, 80 - h, 4, h, ['#ed674b', '#ffce58', '#7bab44'][i % 3])
        d(x + 4 + i * 5, 80 - h, 4, 1, cream)
      }
      d(x + 15, 54, 2, 26)
      d(x - 1, 81, 34, 4)
      d(x + 1, 82, 30, 2, cream)
    }
  }
  for (let i = 0; i < 5; i++) d(20 - i, 34 + i * 3, 116 + 2 * i, 4)
  d(16, 48, 124, 7)
  for (let i = 0; i < 12; i++) {
    const x = 18 + i * 10
    d(x, 36, 10, 14, i % 2 ? cream : red)
    d(x, 37, 10, 2, i % 2 ? '#fff' : light)
    d(x, 48, 10, 5, i % 2 ? '#efbd81' : dark)
    d(x + 1, 53, 8, 3)
    d(x + 2, 52, 6, 2, i % 2 ? '#efbd81' : dark)
  }
  if (eats) {
    // Steaming bowl in the cafe window and a sidewalk menu.
    for (const x of [37, 43, 49]) {
      d(x, 60, 2, 4, cream)
      d(x + 1, 63, 2, 3, cream)
    }
    d(33, 68, 22, 5)
    d(36, 73, 16, 3)
    d(39, 76, 10, 2)
    d(35, 69, 18, 2, cream)
    d(38, 71, 12, 3, '#f78748')
    d(100, 72, 20, 25)
    d(102, 74, 16, 20, '#e99b4a')
    d(103, 75, 14, 18, '#275454')
    d(105, 78, 10, 2, '#ffd277')
    for (let y = 83; y < 92; y += 3) d(105, y, y === 86 ? 7 : 10, 1, cream)
    d(104, 95, 12, 2, '#ce7747')
  } else {
    // Produce crates out front.
    for (const x of [33, 99]) {
      d(x, 84, 24, 12)
      for (let i = 0; i < 3; i++) {
        d(x + 1 + i * 7, 80, 8, 7)
        d(x + 3 + i * 7, 81, 5, 5, x === 33 ? '#f44c32' : '#98d143')
        d(x + 4 + i * 7, 79, 2, 2, '#3d6b38')
      }
      d(x + 2, 87, 20, 7, '#99503d')
      d(x + 2, 87, 20, 2, '#ffc067')
      d(x + 2, 91, 20, 2, '#ffc067')
    }
  }
  for (const x of [18, 124]) {
    d(x, 84, 14, 11)
    d(x + 2, 86, 10, 7, '#d56c44')
    d(x, 86, 14, 2, '#ffad64')
    d(x - 1, 79, 16, 7)
    d(x + 2, 76, 10, 9)
    d(x + 1, 81, 12, 3, '#429548')
    d(x + 4, 78, 6, 5, '#97ca43')
    d(x + 3, 80, 3, 3, cream)
    d(x + 9, 79, 3, 3, '#ff7374')
  }
}
document
  .querySelectorAll('nav canvas')
  .forEach((canvas, i) => storefront(canvas, i === 1))

function landscape() {
  const scene = document.querySelector('#scene')
  const scale = innerWidth < 600 ? 2 : 4
  const w = (scene.width = Math.ceil(innerWidth / scale))
  const h = (scene.height = Math.ceil(document.body.offsetHeight / scale))
  scene.style.height = document.body.offsetHeight + 'px'
  const d = brush(scene)
  // Anchor the tree line to the first shop, even when the shops stack.
  const shop = document.querySelector('nav canvas')
  const ground = Math.round(
    (shop.getBoundingClientRect().top + scrollY + shop.offsetHeight * 0.78) /
      scale,
  )
  d(0, 0, w, h, '#8ed9fb')
  for (let i = 0; i < 6; i++)
    d(0, (ground * (i + 1)) / 7, w, ground / 7 + 2, '#fff9df20')
  for (let i = 0; i < 7; i++) {
    const x = (w * i) / 6 - 17,
      y = h * (0.06 + ((i * 7) % 5) * 0.077)
    d(x, y, 38, 6, '#dff6fc')
    d(x + 3, y - 3, 31, 6, 'white')
    d(x + 9, y - 7, 14, 6, 'white')
    d(x + 13, y - 10, 7, 5, 'white')
  }
  for (let x = 0; x < w; x += 4) {
    const y = ground - 18 + Math.sin(x * 0.065) * 7
    d(x, y, 4, 30, '#74beb2')
    d(x, y + 6, 4, 30, '#71b57a')
  }
  d(0, ground, w, h, '#a6d458')
  for (let x = 0; x < w; x += 23) tree(d, x, ground + 4 + Math.sin(x) * 3)
  for (let i = 0; i < w; i++) {
    const x = (i * 73.71 + i * i * 11.7) % w,
      y = ground + 9 + ((i * 17.3 + i * i * 0.63) % (h * 0.81 - ground))
    d(x, y, 2, 1, '#77b74b')
    if (i % 7 === 0) d(x, y - 1, 2, 2, i % 2 ? cream : '#ff8970')
  }
  const road = Math.round(h * 0.86)
  d(0, road - 5, w, h, '#f5cc94')
  d(0, road, w, h, '#ae806e')
  d(0, road + 2, w, h, '#696480')
  d(0, road + 4, w, h, '#83819a')
  for (let x = 0; x < w; x += 26) d(x, road + h * 0.078, 14, 2, '#ffebb6')
}
landscape()
window.addEventListener('resize', landscape)
document.fonts.ready.then(landscape)
