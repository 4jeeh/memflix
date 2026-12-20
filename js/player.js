import { showPhoto } from './media.js'

export function setupPlayer(album) {
  const view = document.querySelector('#viewer')
  const find = selector => view.querySelector(selector)
  const scene = find('#scene')
  const letter = find('#letter')
  const toggle = find('#toggle')
  const next = find('#next')
  const prev = find('#prev')
  const items = album.photos
  let index = 0
  let timer
  let playing = false
  let remaining = 0
  let deadline = 0

  find('#greeting').textContent = album.age
    ? `Selamat ulang tahun ke-${album.age}, ${album.name}!` : `Untuk ${album.name},`
  find('#message').textContent = album.letter
  find('#signature').textContent = album.from

  function playback(active, restart = false) {
    clearTimeout(timer)
    if (restart) {
      remaining = scene.hidden ? 0 : Math.max(6500, items[index].note.split(/\s+/).length * 400)
    } else if (playing) {
      remaining = Math.max(0, deadline - performance.now())
    }
    playing = active && view.open && !scene.hidden && !document.hidden
    toggle.setAttribute('aria-label', playing ? 'Jeda' : 'Putar')
    toggle.querySelector('use').setAttribute('href', playing ? '#pause' : '#play')
    if (playing) {
      deadline = performance.now() + remaining
      timer = setTimeout(() => {
        if (view.open) show(index + 1, true)
      }, remaining)
    }
  }

  function show(target, autoplay = false) {
    index = Math.min(items.length, Math.max(target, 0))
    scene.hidden = index === items.length
    letter.hidden = !scene.hidden
    if (!view.open) view.showModal()
    playback(autoplay, true)
    view.scrollTop = 0
    if (scene.hidden) {
      find('#greeting').focus({ preventScroll: true })
      return
    }
    const item = items[index]
    showPhoto(find('#frame'), item)
    find('#sceneTitle').textContent = item.title
    find('#sceneText').textContent = item.note
    find('#position').textContent = `${index + 1} / ${items.length}`
    prev.disabled = index === 0
    next.setAttribute('aria-label', index === items.length - 1 ? 'Buka surat penutup' : 'Foto berikutnya')
    if (!view.contains(document.activeElement) || document.activeElement === find('#exit')
        || document.activeElement === find('#replay') || document.activeElement === document.body) {
      toggle.focus({ preventScroll: true })
    }
  }

  function close() {
    playback(false)
    view.close()
  }
  find('#exit').onclick = close
  find('#return').onclick = close
  find('#skip').onclick = () => show(items.length)
  find('#replay').onclick = () => show(0, true)
  prev.onclick = () => show(index - 1, playing)
  next.onclick = () => show(index + 1, playing)
  toggle.onclick = () => playback(!playing)
  view.addEventListener('close', () => {
    if (!view.open) playback(false)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) playback(false)
  })
  view.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowLeft' && index > 0) show(index - 1, playing)
    else if (event.key === 'ArrowRight' && !scene.hidden) show(index + 1, playing)
    else return
    event.preventDefault()
  })
  return show
}
