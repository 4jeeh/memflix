import { normalize, photoURL, shareLink } from './album.js'
import { photos, limits, maxPhotos } from './content.js'
import { showPhoto } from './media.js'

export function setupEditor(album) {
  const editor = document.querySelector('#editor')
  const form = editor.querySelector('form')
  const rows = form.querySelector('#rows')
  const add = form.querySelector('#add')
  const preview = form.querySelector('#preview')
  const feedback = form.querySelector('#feedback')
  const fallback = form.querySelector('#fallback')
  let revision = 0

  function changed() {
    revision++
    feedback.textContent = ''
    fallback.hidden = true
  }

  function order() {
    changed()
    const count = rows.childElementCount
    add.disabled = count >= maxPhotos
    Array.from(rows.children).forEach((row, i) => {
      row.querySelector('.row-title').textContent = `${i + 1}. ${row.querySelector('.captionInput').value || 'Foto baru'}`
      row.querySelector('.earlier').disabled = i === 0
      row.querySelector('.later').disabled = i === count - 1
      row.querySelector('.remove').disabled = count === 1
    })
  }

  function addRow(photo) {
    const row = editor.querySelector('#row').content.firstElementChild.cloneNode(true)
    const field = selector => row.querySelector(selector)
    const select = field('select')
    const url = field('.url')
    const caption = field('.captionInput')
    const note = field('.noteInput')
    const picture = field('.picture')
    const remote = !photos.some(p => p.id === photo.id)
    for (const item of photos) select.add(new Option(item.title, item.id))
    select.add(new Option('Alamat gambar sendiri', 'url'))
    select.value = remote ? 'url' : photo.id
    url.value = remote ? photo.src : ''
    url.maxLength = limits.url
    caption.maxLength = limits.caption
    note.maxLength = limits.note
    caption.value = photo.title
    note.value = photo.note

    function syncSource() {
      const local = photos.find(item => item.id === select.value)
      url.parentElement.hidden = !!local
      url.disabled = !!local
      url.required = !local
      const src = local?.src || photoURL(url.value)
      url.setCustomValidity(!src && url.value ? 'Masukkan alamat gambar HTTPS tanpa kata sandi.' : '')
      if (src) showPhoto(picture, local || { src, alt: caption.value }, true)
      else picture.replaceChildren()
    }

    caption.oninput = order
    url.oninput = () => url.setCustomValidity(photoURL(url.value) ? '' : 'Masukkan alamat gambar HTTPS yang valid.')
    url.onchange = syncSource
    select.onchange = () => {
      const source = photos.find(item => item.id === select.value)
      caption.setCustomValidity('')
      caption.value = source?.title || ''
      note.value = source?.note || ''
      syncSource()
      order()
      if (!source) url.focus()
    }
    field('.earlier').onclick = () => {
      rows.insertBefore(row, row.previousElementSibling)
      order()
      select.focus()
    }
    field('.later').onclick = () => {
      rows.insertBefore(row.nextElementSibling, row)
      order()
      select.focus()
    }
    field('.remove').onclick = () => {
      const adjacent = row.nextElementSibling || row.previousElementSibling
      row.remove()
      order()
      adjacent.querySelector('summary').focus()
    }
    rows.append(row)
    syncSource()
    order()
    return row
  }

  function link() {
    const data = Object.fromEntries(new FormData(form))
    data.age = data.age ? String(Number(data.age)) : ''
    data.photos = Array.from(rows.children, row => {
      const id = row.querySelector('select').value
      return [id === 'url' ? row.querySelector('.url').value : id,
        row.querySelector('.captionInput').value, row.querySelector('.noteInput').value]
    })
    try {
      return shareLink(location.href, normalize(data))
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      feedback.textContent = error.message
      return null
    }
  }

  form.oninput = event => {
    changed()
    const input = event.target
    if (input.required && input.type !== 'url') {
      input.setCustomValidity(input.value.trim() ? '' : 'Isi bagian ini terlebih dahulu.')
    }
  }
  preview.onclick = () => {
    if (!form.reportValidity()) return
    const target = link()
    if (target) window.open(target, '_blank', 'noopener')
  }

  form.onsubmit = async event => {
    event.preventDefault()
    const target = link()
    if (!target) return
    changed()
    const request = revision
    try {
      await navigator.clipboard.writeText(target)
      if (request === revision) feedback.textContent = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
        ? 'Tautan lokal tersalin. Tautan ini hanya berfungsi di perangkat ini.'
        : 'Tautan tersalin. Kirim ke penerima lewat aplikasi pesan.'
    } catch {
      if (request !== revision) return
      feedback.textContent = 'Browser tidak bisa menyalin tautan.'
      fallback.hidden = false
      const input = fallback.querySelector('input')
      input.value = target
      input.select()
    }
  }

  add.onclick = () => {
    const row = addRow(photos[rows.childElementCount % photos.length])
    row.open = true
    row.querySelector('select').focus()
  }
  editor.addEventListener('close', changed)
  rows.addEventListener('invalid', event => {
    event.target.closest('details').open = true
  }, true)
  editor.querySelector('#cancel').onclick = () => editor.close()
  return () => {
    if (!rows.childElementCount) {
      for (const input of form.querySelectorAll('[name]')) {
        input.value = album[input.name]
        if (limits[input.name]) input.maxLength = limits[input.name]
      }
      album.photos.forEach(addRow)
    }
    editor.showModal()
  }
}
