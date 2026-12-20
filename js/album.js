import { defaults, photos, limits, maxPhotos } from './content.js'

const prefix = '#album='
const maxLength = 16000

export function clean(value, limit) {
  if (typeof value !== 'string') return ''
  return value.replace(/[\p{Cc}\p{Bidi_Control}]/gu, c => c === '\n' ? c : ' ')
    .trim().slice(0, limit).replace(/[\uD800-\uDBFF]$/, '')
}

export function photoURL(value) {
  if (typeof value !== 'string' || value.length > limits.url) return ''
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password) return ''
    return url.href.length <= limits.url ? url.href : ''
  } catch (error) {
    if (error instanceof TypeError) return ''
    throw error
  }
}

function readPhoto(row) {
  if (!Array.isArray(row)) return null
  const [id, caption, note] = row
  const source = photos.find(p => p.id === id)
  const src = source?.src || photoURL(id)
  if (!src) return null
  const title = clean(caption, limits.caption) || source?.title || 'Foto kita'
  return { id: source?.id || src, src, title, alt: source?.alt || title,
    note: note === undefined ? source?.note || '' : clean(note, limits.note) }
}

export function normalize(input) {
  const data = input && typeof input === 'object' ? input : {}
  const album = { ...defaults }
  for (const key of ['name', 'from', 'title', 'intro', 'letter']) {
    album[key] = clean(data[key], limits[key]) || defaults[key]
  }
  const age = clean(data.age, 6)
  album.age = /^[1-9]\d{0,2}$/.test(age) && Number(age) <= 130 ? age : ''
  const list = Array.isArray(data.photos) ? data.photos.slice(0, maxPhotos).map(readPhoto).filter(Boolean) : []
  album.photos = list.length ? list : photos.map(p => ({ ...p }))
  return album
}

export function readLink(url) {
  if (url.hash.startsWith(prefix)) {
    try {
      if (url.hash.length <= maxLength) {
        const data = JSON.parse(decodeURIComponent(url.hash.slice(prefix.length)))
        if (clean(data?.name, limits.name) && Array.isArray(data.photos)
            && data.photos.length > 0 && data.photos.length <= maxPhotos && data.photos.every(readPhoto)) {
          return { album: normalize(data), demo: false }
        }
      }
    } catch (error) {
      if (!(error instanceof SyntaxError || error instanceof URIError)) throw error
    }
    return { album: normalize(), demo: true, invalid: true }
  }
  const params = url.searchParams
  const demo = !['name', 'title', 'age'].some(key => params.has(key))
  if (demo) return { album: normalize(), demo }
  return {
    demo, album: normalize({ name: params.get('name') || 'kamu', title: params.get('title'),
      age: params.get('age'), from: 'Aku' }),
  }
}

export function shareLink(base, album) {
  const url = new URL(base)
  url.search = ''
  const rows = album.photos.map(({ id, title, note }) => {
    const original = photos.find(p => p.id === id)
    return original?.title === title && original.note === note ? [id] : [id, title, note]
  })
  url.hash = prefix + encodeURIComponent(JSON.stringify({ ...album, photos: rows }))
  if (url.hash.length > maxLength) throw new RangeError('Tautan terlalu panjang. Persingkat pesan atau alamat foto.')
  return url.href
}
