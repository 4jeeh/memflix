export const defaults = {
  name: 'Penerima',
  from: 'Pengirim',
  title: 'Hari-hari kecil kita.',
  age: '',
  intro: 'Aku bongkar isi kamera lama kita dan menemukan foto-foto ini. Ternyata kita sering sekali lupa waktu kalau sudah bersama.',
  letter: 'Aku masih ingat kamu bilang, “Sebentar saja, ya.” Lalu kita duduk di pantai sampai gelap.\n\nTerima kasih sudah selalu punya waktu untukku. Minggu depan, kita ke sana lagi?',
}

export const photos = [
  { id: 'pantai', src: 'images/pantai.webp', alt: 'Dua sahabat berlari bergandengan di tepi laut saat senja',
    title: 'Sore di pantai', note: 'Katamu cuma mau mencelupkan kaki. Sepuluh menit kemudian, kita pulang dengan celana basah.' },
  { id: 'kopi', src: 'images/cozy-cafe.webp', alt: 'Papan nama kafe di bawah langit senja',
    title: 'Meja dekat jendela', note: 'Satu es kopi, dua sedotan. Kita patungan karena uang sisanya untuk ongkos pulang.' },
  { id: 'bioskop', src: 'images/cinema-night.webp', alt: 'Deretan kursi merah di bioskop',
    title: 'Baris paling belakang', note: 'Aku lupa judul filmnya. Yang kuingat, kamu tertidur sebelum popcorn kita habis.' },
  { id: 'kembang', src: 'images/sparkler-celebration.webp', alt: 'Percikan kembang api kecil di tangan',
    title: 'Satu korek terakhir', note: 'Kita cuma punya satu batang korek lagi. Untung anginnya berhenti sebentar.' },
  { id: 'makan', src: 'images/candlelight-dinner.webp', alt: 'Cahaya hangat di meja makan',
    title: 'Makan malam', note: 'Kamu minta pelayan memotret kita. Entah bagaimana, yang masuk kamera malah mejanya.' },
  { id: 'pagi', src: 'images/golden-sunset.webp', alt: 'Ombak kecil dan matahari di garis laut',
    title: 'Sebelum pulang', note: 'Foto terakhir di kamera. Kita duduk di luar bingkai, mengibas pasir dari sepatu.' },
]

export const limits = { name: 40, from: 40, title: 70, intro: 240, letter: 900, caption: 60, note: 240, url: 700 }
export const maxPhotos = 10
