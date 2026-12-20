export function showPhoto(container, photo, lazy = false) {
  const image = new Image()
  image.alt = photo.alt
  image.loading = lazy ? 'lazy' : 'eager'
  image.referrerPolicy = 'no-referrer'
  image.addEventListener('error', () => {
    const fallback = document.createElement('span')
    fallback.className = 'missing'
    fallback.textContent = 'Foto tidak tersedia'
    image.replaceWith(fallback)
  }, { once: true })
  container.replaceChildren(image)
  image.src = photo.src
}

export function setupMusic() {
  const audio = document.querySelector('#music')
  const buttons = document.querySelectorAll('.sound')
  let wanted = false
  let attempt = 0
  audio.volume = 0.4

  function render(label, active = false) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(active))
      button.querySelector('span').textContent = label
      button.setAttribute('aria-label', active ? 'Matikan musik' : label === 'Musik' ? 'Putar musik' : label)
    }
  }

  async function update() {
    const current = ++attempt
    if (!wanted || document.hidden) {
      audio.pause()
      render('Musik')
      return
    }
    render('Memuat…')
    try {
      if (audio.error) audio.load()
      await audio.play()
      if (current === attempt) render('Musik aktif', true)
    } catch {
      if (current !== attempt) return
      wanted = false
      render('Coba musik lagi')
    }
  }

  audio.addEventListener('error', () => {
    wanted = false
    attempt++
    render('Coba musik lagi')
  })
  buttons.forEach(button => button.addEventListener('click', () => {
    wanted = !wanted
    update()
  }))
  document.addEventListener('visibilitychange', update)
  render('Musik')
}
