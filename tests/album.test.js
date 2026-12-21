import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clean, normalize, photoURL, readLink, shareLink } from '../js/album.js'
import { defaults, photos, maxPhotos } from '../js/content.js'

const base = 'https://example.org/memflix/'
const open = path => readLink(new URL(path, base))

test('album contoh dan tautan lama punya pintu masuk berbeda', () => {
  assert.equal(open('').demo, true)
  const { demo, album } = open('?name=Penerima&title=Jalan+Pagi&age=25')
  assert.equal(demo, false)
  assert.equal(album.name, 'Penerima')
  assert.equal(album.title, 'Jalan Pagi')
  assert.equal(album.age, '25')
})

test('nama dan usia tetap dibatasi saat melewati formulir', () => {
  for (const age of ['-999', '0', '2e1', '999', '25th', '1.5']) {
    assert.equal(open('?age=' + age).album.age, '')
  }
  assert.equal(clean('A\u202eB', 3), 'A B')
  assert.equal(clean('A🌊', 2), 'A')
  assert.equal(normalize({ title: 'a'.repeat(200) }).title.length, 70)
  assert.equal(normalize({ title: [] }).title, defaults.title)
})

test('tautan tersimpan di fragmen tanpa membawa parameter lama', () => {
  const album = normalize({ name: 'Tamu A & Tamu B', letter: 'Foto #2?\n100% ❤', age: '30',
    photos: [['pagi'], ['https://example.org/demo.jpg?a=2&b=1', 'Untukmu', ''], ['kopi', 'Kopi', 'Pesan']] })
  const target = new URL(shareLink(base + '?name=Old#other', album))
  assert.equal(target.search, '')
  assert.equal(target.pathname, '/memflix/')
  assert.deepEqual(readLink(target), { album, demo: false })
})

test('alamat foto hanya menerima HTTPS tanpa kredensial', () => {
  for (const bad of ['javascript:alert(1)', 'data:text/html,a', 'http://example.org', '/x', 'https://u:p@example.org/', null]) {
    assert.equal(photoURL(bad), '')
  }
  assert.equal(normalize({ photos: [['data:,foo'], ['pagi']] }).photos.length, 1)
  assert.equal(normalize({ photos: Array(15).fill(['kopi']) }).photos.length, maxPhotos)
})

test('tautan terpotong ditandai sebagai contoh dan tidak merusak album', () => {
  for (const path of ['#album=%', '#album=[]', '#album=null', '#album=%7B', '#album=' + 'x'.repeat(17000)]) {
    const result = open(path)
    assert.ok(result.invalid && result.demo)
    assert.deepEqual(result.album.photos, photos)
  }
})

test('foto yang tidak valid tidak diam-diam mengubah urutan hadiah', () => {
  const data = { name: 'Contoh', photos: [['kopi'], ['javascript:alert(1)']] }
  assert.ok(open('#album=' + encodeURIComponent(JSON.stringify(data))).invalid)
})

test('album besar tidak dipotong diam-diam', () => {
  const album = normalize({ photos: Array(10).fill(['kopi', 'Kopi', '海'.repeat(240)]) })
  assert.throws(() => shareLink(base, album), RangeError)
})
