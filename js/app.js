import { readLink } from './album.js'
import { showPhoto, setupMusic } from './media.js'
import { setupPlayer } from './player.js'
import { setupEditor } from './editor.js'

const { album, demo, invalid } = readLink(new URL(location.href))
const get = selector => document.querySelector(selector)
const show = setupPlayer(album)
const openEditor = setupEditor(album)
setupMusic()
window.addEventListener('hashchange', () => location.reload())

if (invalid) {
  get('#notice').hidden = false
  get('#notice').textContent = 'Tautan tidak lengkap. Ini album contoh. Minta pengirim mengirim ulang tautannya.'
}

document.title = `${album.title} · Memflix`
get('#create').hidden = !demo
get('#create').onclick = openEditor
get('#makeAnother').onclick = demo ? openEditor : () => location.assign('?buat')
if (demo && new URLSearchParams(location.search).has('buat')) openEditor()
get('#browse').onclick = () => {
  const gallery = get('#galeri')
  gallery.focus({ preventScroll: true })
  gallery.scrollIntoView()
}
get('#credit').textContent = `Dari ${album.from} untuk ${album.name}`
get('#to').textContent = `Untuk ${album.name},`
get('#intro').textContent = album.intro
const words = album.title.split(/\s+/)
const last = document.createElement('em')
last.textContent = words.pop()
get('#title').append(words.length ? words.join(' ') + ' ' : '', last)
get('#title').classList.toggle('long', album.title.length > 28)

const cover = album.photos[0]
get('#cover .caption').textContent = cover.title
showPhoto(get('#cover .picture'), cover)
get('#cover').onclick = () => show(0)
get('#start').onclick = () => show(0, true)
get('#openLetter').onclick = () => show(album.photos.length)

const strip = get('#strip')
get('#count').textContent = `${album.photos.length} foto`
album.photos.forEach((photo, index) => {
  const button = document.createElement('button')
  const title = document.createElement('span')
  const frame = document.createElement('span')
  frame.className = 'picture'
  showPhoto(frame, photo, true)
  button.setAttribute('aria-label', `Foto ${index + 1}, ${photo.title}`)
  title.dataset.frame = String(index + 1).padStart(2, '0')
  title.textContent = photo.title
  button.append(frame, title)
  button.onclick = () => show(index)
  strip.append(button)
})

function syncScroll() {
  const end = strip.scrollWidth - strip.clientWidth
  get('#scrollTools').hidden = end < 2
  get('#left').disabled = strip.scrollLeft <= 1
  get('#right').disabled = strip.scrollLeft >= end - 1
}

function scroll(direction) {
  const [first, second] = strip.children
  if (second) strip.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) })
}

get('#left').onclick = () => scroll(-1)
get('#right').onclick = () => scroll(1)
strip.addEventListener('scroll', syncScroll)
new ResizeObserver(syncScroll).observe(strip)
syncScroll()
