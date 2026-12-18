import '@fontsource/pixelify-sans/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import { createElement, Volume2, VolumeX } from 'lucide'
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch((error) => {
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
if ($('#sound'))
  $('#sound').onclick = () => {
    muted = !muted
    save('quiet', muted)
    sound()
    beep()
  }
if ($('#sound')) sound()
export { icon, read, save, beep }
