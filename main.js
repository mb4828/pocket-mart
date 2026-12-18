import '@fontsource/pixelify-sans/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import {
  createElement,
  Volume2,
  VolumeX,
  ReceiptText,
  ArrowRight,
  ShoppingBasket,
  Hand,
  CreditCard,
  Banknote,
  TicketPercent,
  Check,
  ScanBarcode,
  Nfc,
  X,
  CircleHelp,
} from 'lucide'
import './style.css'

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
    console.warn('Could not enable offline play.', error)
  })
}

const $ = (s) => document.querySelector(s)
const icon = (name, size = 24) =>
  createElement(name, {
    width: size,
    height: size,
    'stroke-width': 2.5,
    'aria-hidden': true,
  }).outerHTML
const money = (n) => '$' + (n / 100).toFixed(2)
// Array positions are product IDs in saved orders and p*.webp filenames.
const products = [
  { name: 'Apple', cents: 85 },
  { name: 'Milk', cents: 325 },
  { name: 'Bread', cents: 250 },
  { name: 'Orange juice', cents: 365 },
  { name: 'Bananas', cents: 135 },
  { name: 'Chips', cents: 249 },
  { name: 'Tomato soup', cents: 179 },
  { name: 'Chocolate', cents: 195 },
  { name: 'Cheese', cents: 415 },
  { name: 'Eggs', cents: 389 },
  { name: 'Cereal', cents: 450 },
  { name: 'Grapes', cents: 299 },
  { name: 'Pineapple', cents: 349 },
  { name: 'Strawberry jam', cents: 429 },
  { name: 'Broccoli', cents: 185 },
  { name: 'Donut', cents: 125 },
  { name: 'Carrots', cents: 149 },
  { name: 'Tuna', cents: 215 },
  { name: 'Popcorn', cents: 265 },
  { name: 'Avocado', cents: 159 },
  { name: 'Watermelon', cents: 295 },
  { name: 'Peanut butter', cents: 379 },
  { name: 'Croissant', cents: 225 },
  { name: 'Ice cream', cents: 499 },
  { name: 'Orange', cents: 110 },
  { name: 'Strawberries', cents: 375 },
  { name: 'Red bell pepper', cents: 155 },
  { name: 'Sweet corn', cents: 95 },
  { name: 'Pasta sauce', cents: 345 },
  { name: 'Bow-tie pasta', cents: 245 },
]
const customers = [
  { sprite: 1, greeting: 'Hi! Just these, please.' },
  { sprite: 6, greeting: 'Morning, neighbor!' },
  { sprite: 2, greeting: 'Hey! How’s it going?' },
  { sprite: 7, greeting: 'Hi! Found everything!' },
  { sprite: 3, greeting: 'Lovely day, isn’t it?' },
  { sprite: 8, greeting: 'Hey! How’s your shift?' },
  { sprite: 4, greeting: 'Hi there!' },
  { sprite: 9, greeting: 'Hello! How are you?' },
  { sprite: 5, greeting: 'Good to see you!' },
  { sprite: 10, greeting: 'Hey! Just a few things.' },
]
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
const save = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch {}
}
let muted = read('quiet'),
  audio
function beep(freq = 980, duration = 0.09, delay = 0) {
  if (muted || !window.AudioContext) return
  audio ||= new AudioContext()
  const t = audio.currentTime + delay,
    o = audio.createOscillator(),
    g = audio.createGain()
  o.frequency.value = freq
  g.gain.setValueAtTime(0.09, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  o.connect(g).connect(audio.destination)
  o.start(t)
  o.stop(t + duration)
}
function sound() {
  $('#sound').innerHTML = icon(muted ? VolumeX : Volume2, 22)
  $('#sound').title = muted ? 'Turn sound on' : 'Mute sound'
  $('#sound').setAttribute('aria-label', $('#sound').title)
}
$('#sound').onclick = () => {
  muted = !muted
  save('quiet', muted)
  sound()
  beep()
}
sound()
function order(shift = 1, index = 0, score = 0, sales = 0, perfect = 0) {
  const items = []
  const count = shift === 1 && !index ? 4 : 3 + Math.floor(Math.random() * 3)
  while (items.length < count) {
    const id =
      shift === 1 && !index
        ? items.length
        : Math.floor(Math.random() * products.length)
    if (!items.includes(id)) items.push(id)
  }
  return {
    shift,
    index,
    score,
    sales,
    perfect,
    items,
    scans: [],
    step: 'scan',
    cash: (index + shift) % 2 === 1,
    coupon: [0, 100, 0, 150, 50][index],
    discount: 0,
    change: [],
    errors: 0,
  }
}
let s = read('mart-v1') || order(),
  message = ''
const total = () =>
  s.scans.reduce((n, i) => n + products[i].cents, 0) - s.discount
const tender = () => [500, 1000, 2000, 5000].find((n) => n > total())
const due = () => tender() - total()
const counted = () => s.change.reduce((n, v) => n + v, 0)
const denomination = (v) => (v >= 100 ? '$' + v / 100 : v + '¢')
const cashSprite = (v) =>
  `<img class="${v >= 100 ? 'bill' : 'coin'}" src="${import.meta.env.BASE_URL}art/cash-${v}.webp" draggable="false" alt="${denomination(v)}">`
const btn = (action, label, cls = '') =>
  `<button data-action="${action}" class="${cls}">${label}</button>`
const row = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`
const pixel = (path, color, detail = '') =>
  `<svg viewBox="0 0 24 24" width="26" height="26" shape-rendering="crispEdges" aria-hidden="true"><path d="${path}" fill="${color}" stroke="#33293e" stroke-width="2"/>${detail}</svg>`
const star = pixel(
  'M10 2h4v4h2v2h6v4h-2v2h-2v7h-4v-2h-4v2H6v-7H4v-2H2V8h6V6h2z',
  '#ffca39',
  '<path fill="#fff5ae" d="M10 8h2v2h-2zM6 10h4v2H6z"/>',
)
const person = pixel(
  'M9 3h6v2h2v6h-2v2H9v-2H7V5h2zM6 15h12v2h2v5H4v-5h2z',
  '#8ddbc6',
  '<path fill="#379a9b" d="M6 19h12v2H6z"/>',
)
const sun = pixel(
  'M9 6h6v2h2v2h1v5h-2v2H8v-2H6v-5h1V8h2z',
  '#ffbe38',
  '<path stroke="#ed7f26" stroke-width="2" d="M12 0v4m0 15v4M0 12h4m16 0h4M3 3l3 3m12 12 3 3M3 21l3-3M18 6l3-3"/>',
)
const cardColors = ['#6757c3', '#2065ae', '#087b72', '#b33e63', '#434966']
function render() {
  if (s.step === 'card') {
    s.cardColor ??= Math.floor(Math.random() * cardColors.length)
    s.cardDigits ??= String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  }
  save('mart-v1', s)
  const { shift, index, score, step, scans, items, cash } = s
  const remaining = items.filter((i) => !scans.includes(i)),
    ready = !remaining.length
  const { sprite, greeting } =
    customers[((shift - 1) * 5 + index) % customers.length]
  $('#stats').innerHTML =
    `<div>${sun}Shift ${shift}</div><div>${person}<span>Customer</span> ${index + 1}/5</div><div>${star}${score} <span>pts</span></div>`
  const customer = $('#customer')
  const belt = $('#belt')
  const isNewCustomer = customer.dataset.id !== String(sprite)
  if (isNewCustomer) {
    customer.dataset.id = sprite
    customer.innerHTML =
      `<img alt="Customer ${index + 1}" src="${import.meta.env.BASE_URL}art/c${sprite}.webp">`
    const portrait = customer.firstElementChild
    const [entrance] = step === 'scan' ? portrait.getAnimations() : []
    belt.inert = Boolean(entrance)
    if (entrance) {
      const revealItems = () => {
        if (portrait.isConnected) belt.inert = false
      }
      entrance.finished.then(revealItems, revealItems)
    }
  }
  let speech = greeting,
    guide = 'Tap or drag items to the scanner',
    symbol = Hand,
    body = '',
    drawer = '',
    buttons = '',
    label = 'Total',
    amount = money(total())
  $('#scanner').hidden = step === 'card'
  $('#reader').hidden = step !== 'card'
  belt.innerHTML = remaining
    .map(
      (id) =>
        `<button class="item" data-id="${id}" aria-label="Scan ${products[id].name}"><img draggable="false" src="${import.meta.env.BASE_URL}art/p${id}.webp" alt=""></button>`,
    )
    .join('')
  if (step === 'scan') {
    if (ready) {
      guide = 'All scanned! Press Checkout'
      speech = 'That’s everything!'
      symbol = Check
    }
    body =
      `<h2>${icon(ReceiptText, 22)}Receipt <small>${scans.length} / ${items.length}</small></h2>` +
      (scans.length
        ? scans
            .map((i) => row(products[i].name, money(products[i].cents)))
            .join('')
        : `<div class="empty">${icon(ShoppingBasket, 54)}No items scanned</div>`)
    buttons = `<button class="primary" data-action="checkout" ${ready ? '' : 'disabled'}>Checkout ${icon(ArrowRight)}</button>`
  } else if (step === 'coupon') {
    speech = 'I have a coupon!'
    guide = 'Tap or drag the coupon to the scanner'
    symbol = TicketPercent
    belt.innerHTML =
      `<button class="coupon slip" data-action="apply" aria-label="Apply coupon for ${money(s.coupon)} off">
      <strong>${money(s.coupon)} OFF</strong><i></i></button>`
    body =
      `<h2>${icon(TicketPercent)}Store coupon</h2>` +
      row('Subtotal', amount) +
      row('Coupon value', money(s.coupon)) +
      '<div class="empty">' +
      icon(ScanBarcode, 48) +
      'Waiting for scan</div>'
  } else if (step === 'pay') {
    speech = cash ? 'Cash, please!' : 'I’ll pay by card.'
    guide = cash
      ? 'The customer is paying with cash'
      : 'The customer is paying by card'
    symbol = cash ? Banknote : CreditCard
    body =
      '<h2>Payment</h2>' +
      row('Subtotal', money(total() + s.discount)) +
      (s.discount ? row('Coupon', '−' + money(s.discount)) : '') +
      row('Total due', amount)
    buttons =
      '<div class="choices">' +
      btn('cash', icon(Banknote) + 'Cash') +
      btn('card', icon(CreditCard) + 'Card') +
      '</div>'
  } else if (step === 'card') {
    const maskedCard = '•••• ' + s.cardDigits
    speech = 'Here’s my card!'
    guide = 'Tap or drag the card to the reader'
    symbol = Nfc
    belt.innerHTML =
      `<button class="card slip" style="background-color: ${cardColors[s.cardColor]}" data-action="charge" aria-label="Pay by credit card">
      <span>POCKET BANK ${icon(Nfc)}</span><i></i><strong>${maskedCard}</strong></button>`
    $('#reader').innerHTML = `<div>${icon(Nfc)}Reader</div><i></i>`
    body =
      `<h2>${icon(CreditCard)}Card payment</h2>` +
      row('Total due', amount) +
      row('Card', maskedCard) +
      '<div class="empty">' +
      icon(Nfc, 48) +
      'Waiting for card</div>'
  } else if (step === 'cash') {
    speech = 'Here’s ' + money(tender()) + '!'
    guide = 'Count out the exact change'
    symbol = Banknote
    label = 'Change due'
    amount = money(due())
    if (s.change.length) guide = 'Tap change to return it'
    body =
      row('Total / Paid', money(total()) + ' / ' + money(tender())) +
      row('Counted', money(counted()))
    drawer =
      '<div class="drawer">' +
      [2000, 1000, 500, 100, 25, 10, 5, 1]
        .map((v) => btn(v, cashSprite(v)))
        .join('') +
      '</div>'
    buttons = btn('give', 'Give change ' + icon(ArrowRight), 'primary')
  } else {
    speech = 'Thanks so much!'
    guide = index === 4 ? 'Shift complete!' : 'Payment complete!'
    symbol = Check
    label = index === 4 ? 'Shift score' : 'Paid'
    if (index === 4) amount = score + ' pts'
    body =
      `<h2>${star}${index === 4 ? 'Shift complete' : 'Sale complete'}</h2>` +
      row('Points earned', '+' + s.bonus) +
      row('Shift sales', money(s.sales)) +
      row('Perfect orders', s.perfect + ' / ' + (index + 1))
    buttons = btn(
      'next',
      (index === 4 ? 'Next shift' : 'Next customer') + icon(ArrowRight),
      'primary',
    )
  }
  if (s.change.length && (step === 'cash' || step === 'done')) {
    const returning = step === 'cash'
    const pieces = s.change.map((value, index) => {
      const sprite = cashSprite(value)
      return returning
        ? `<button data-return="${index}" aria-label="Return ${denomination(value)} to drawer">${sprite}</button>`
        : `<span>${sprite}</span>`
    })
    belt.innerHTML = `<div class="pile${returning ? '' : ' paid-change'}">${pieces.join('')}</div>`
    const pile = belt.firstElementChild
    pile.scrollTop = pile.scrollHeight
  }
  const bubble = $('#speech')
  bubble.hidden = false
  bubble.textContent = speech
  if (isNewCustomer && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    bubble.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: 420,
      duration: 140,
      fill: 'backwards',
    })
  }
  $('#guide').innerHTML = icon(symbol, 24) + guide
  $('#pos').innerHTML = `
    <div id="display"><span>${label}</span><strong>${amount}</strong></div>
    <div class="receipt">
      <div class="paper ${step}">${body}${message ? '<div class="error" role="alert">' + message + '</div>' : ''}</div>
      ${drawer}
    </div>
    ${buttons}`
}
function finish() {
  s.step = 'done'
  s.bonus =
    Math.max(10, 100 - 20 * s.errors) +
    s.scans.length * 10 +
    (s.discount ? 20 : 0)
  s.score += s.bonus
  s.sales += total()
  if (!s.errors) s.perfect++
  beep(660, 0.25)
  beep(880, 0.3, 0.1)
  beep(1320, 0.35, 0.21)
}
function mistake(msg) {
  message = msg
  s.errors++
  beep(150, 0.35)
}
async function advanceCustomer() {
  const button = $('[data-action="next"]')
  if (button.disabled) return
  button.disabled = true

  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (animate) {
    const customer = $('#customer img')
    const duration = 500
    $('#speech').hidden = true
    const departure = customer.animate(
      [
        { transform: getComputedStyle(customer).transform },
        { transform: 'translateX(100cqw)' },
      ],
      { duration, easing: 'ease-in-out', fill: 'forwards' },
    )
    const change = $('#belt .paid-change')
    if (change) {
      const pile = change.getBoundingClientRect()
      const store = $('#store').getBoundingClientRect()
      const x = store.right - pile.left - pile.width / 2
      const y = store.bottom - pile.top - pile.height / 2
      const handoff = shrinkAway(change, x, y, duration)
      await Promise.all([departure.finished, handoff.finished])
    } else {
      await departure.finished
    }
    customer.remove()
  }

  if (s.index === 4) {
    await startNextShift(animate)
  } else {
    s = order(s.shift, s.index + 1, s.score, s.sales, s.perfect)
    render()
  }
}
async function startNextShift(showNight) {
  const nightfall = $('#nightfall')
  if (showNight) {
    nightfall.hidden = false
    const dusk = nightfall.animate(
      [{ opacity: 0 }, { opacity: 1, offset: 0.55 }, { opacity: 1 }],
      { duration: 680, fill: 'forwards' },
    )
    await dusk.finished
    dusk.cancel()
  }

  s = order(s.shift + 1)
  render()
  $('#live').textContent = `Shift ${s.shift} started.`

  if (showNight) {
    await nightfall.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 420,
      easing: 'ease-out',
    }).finished
    nightfall.hidden = true
  }
}
function action(a, source) {
  message = ''
  switch (a) {
    case 'checkout':
      s.step = s.coupon ? 'coupon' : 'pay'
      break
    case 'apply':
      if (s.step !== 'coupon') return
      animateInto(source, $('#glass'))
      flashScanner()
      s.discount = s.coupon
      s.step = 'pay'
      beep()
      break
    case 'cash':
    case 'card':
      if ((a === 'cash') === s.cash) s.step = a
      else mistake(s.cash ? 'They asked for cash.' : 'They asked for card.')
      break
    case 'charge': {
      if (s.step !== 'card') return
      const reader = $('#reader')
      animateInto(source, reader.querySelector('div'))
      finish()
      save('mart-v1', s)
      $('#belt').replaceChildren()
      reader.classList.add('approved')
      reader.querySelector('div').innerHTML = icon(Check) + 'Paid'
      $('#guide').innerHTML = icon(Check) + 'Payment approved!'
      $('.paper .empty').innerHTML = icon(Check, 48) + 'Payment approved'
      setTimeout(() => {
        reader.classList.remove('approved')
        render()
      }, 450)
      return
    }
    case 'return':
      s.change.splice(Number(source.dataset.return), 1)
      beep(360, 0.06)
      break
    case 'give':
      if (counted() === due()) finish()
      else
        mistake(
          counted() > due()
            ? 'Too much. Try again!'
            : 'Still short. Try again!',
        )
      break
    case 'next':
      void advanceCustomer()
      return
    default:
      s.change.push(Number(a))
      beep(510, 0.06)
  }
  render()
}
function flashScanner() {
  $('#glass i').animate(
    [{ background: '#84ffb6', boxShadow: '0 0 15px 6px #38ff83' }, {}],
    350,
  )
}
function animateInto(source, target) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const shop = $('#shop')
  const frame = shop.getBoundingClientRect()
  const box = source.getBoundingClientRect()
  const destination = target.getBoundingClientRect()
  const ghost = (source.querySelector('img') ?? source).cloneNode(true)
  ghost.classList.add('scan-animation')
  ghost.inert = true
  ghost.removeAttribute('data-action')
  ghost.style.removeProperty('transform')
  Object.assign(ghost.style, {
    left: `${box.left - frame.left - shop.clientLeft}px`,
    top: `${box.top - frame.top - shop.clientTop}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  })
  shop.append(ghost)

  const x = destination.x + destination.width / 2 - box.x - box.width / 2
  const y = destination.y + destination.height / 2 - box.y - box.height / 2
  const movement = shrinkAway(ghost, x, y, 245)
  movement.finished.then(() => ghost.remove(), () => ghost.remove())
}
function shrinkAway(element, x, y, duration) {
  return element.animate(
    [
      { translate: '0 0', scale: 1 },
      {
        translate: `${x}px ${y}px`,
        scale: 0.75,
        opacity: 1,
        offset: 0.73,
      },
      { translate: `${x}px ${y}px`, scale: 0.3, opacity: 0 },
    ],
    { duration, fill: 'forwards' },
  )
}
function scan(el) {
  const id = +el.dataset.id
  if (!el.isConnected || s.step !== 'scan' || s.scans.includes(id)) return
  animateInto(el, $('#glass'))
  flashScanner()
  s.scans.push(id)
  beep(1220, 0.16)
  render()
  $('#live').textContent =
    products[id].name + ' scanned. Total ' + money(total())
}
$('main').onclick = (e) => {
  const el = e.target.closest('button')
  if (el?.classList.contains('item')) scan(el)
  else if (el?.hasAttribute('data-return'))
    action('return', el)
  else if (el?.dataset.action) action(el.dataset.action, el)
}
let drag
$('#belt').onpointerdown = (e) => {
  const el = e.target.closest('.item, .slip')
  if (!el || drag || e.button !== 0) return
  el.setPointerCapture(e.pointerId)
  drag = {
    el,
    target: $(s.step === 'card' ? '#reader' : '#scanner'),
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
  }
}
$('#belt').onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return
  let x = e.clientX - drag.x,
    y = e.clientY - drag.y
  if (Math.hypot(x, y) > 7) drag.moved = true
  if (drag.moved) {
    drag.el.style.transform = `translate(${x}px,${y}px) scale(1.1)`
    drag.el.style.zIndex = 3
    drag.target.classList.toggle('over', onTarget(e))
  }
}
function onTarget(e) {
  const r = drag.target.getBoundingClientRect()
  const margin = drag.el.classList.contains('item') ? 12 : 0
  return (
    e.clientX >= r.left - margin &&
    e.clientX <= r.right + margin &&
    e.clientY >= r.top - margin &&
    e.clientY <= r.bottom + margin
  )
}
function drop(e) {
  if (drag?.id !== e.pointerId) return
  const { el, moved, target } = drag
  const accepted = moved && e.type === 'pointerup' && onTarget(e)
  drag = null
  target.classList.remove('over')
  if (accepted) {
    el.click()
  } else if (moved) {
    // Replace the dragged button so a missed drop cannot trigger a click.
    render()
  }
  el.removeAttribute('style')
}
$('#belt').onpointerup =
  $('#belt').onpointercancel =
  $('#belt').onlostpointercapture =
    drop
const dialog = $('dialog')
$('#help').onclick = () => {
  dialog.querySelector('article').innerHTML =
    `<h2>${icon(CircleHelp)}How to play <button aria-label="Close">${icon(X)}</button></h2>
  <p>Serve five customers each shift. Tap each grocery or drag it to the red scanner, then press Checkout.</p>
  <p>Tap a coupon or drag it onto the scanner. Tap the card or drag it onto the reader. For cash, select bills and coins to give exact change. Tap money on the belt to return it to the drawer. Prices include tax.</p>
  <p>Earn 100 points per sale, 10 per item and 20 per coupon. Each incorrect payment choice or change attempt costs 20 from the sale bonus, down to 10.</p>
  <p>Your progress saves on this device.</p>${btn('resume', 'Back to work', 'primary')}`
  dialog.showModal()
}
dialog.onclick = (e) => {
  if (e.target === dialog || e.target.closest('button')) dialog.close()
}
render()
