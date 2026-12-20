# Memflix

Memflix adalah album foto yang bisa dikirim lewat satu tautan. Penerima langsung melihat sampul dan catatan pembuka. Mereka bisa memilih satu foto dari rol film, memutar cerita secara berurutan, atau langsung membaca surat penutup.

## Mencoba di komputer sendiri

Jalankan dari direktori proyek dengan Python 3.

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Buka [album contoh](http://127.0.0.1:8080/) atau [editor](http://127.0.0.1:8080/?buat). Gunakan HTTP karena aplikasi memuat modul JavaScript. Tautan dari server lokal hanya berfungsi di perangkat yang menjalankan server tersebut.

## Membuat hadiah

1. Pilih **Buat album**, lalu ganti nama, judul, dan pesan contoh. Jika usia diisi, surat penutup memuat ucapan ulang tahun.
2. Buka baris foto untuk mengganti gambar atau ceritanya. Gunakan 1–10 foto bawaan atau alamat gambar HTTPS langsung yang dapat dibuka penerima. Foto pertama menjadi sampul.
3. Susun urutan dengan tombol panah. Isi surat penutup, lalu pilih **Pratinjau** untuk melihat album sebagai penerima.
4. Pilih **Salin tautan** sebelum meninggalkan halaman. Jika browser menolak akses clipboard, salin dari kolom yang muncul. Bagikan seluruh tautan, termasuk bagian setelah tanda pagar, dari situs yang dapat diakses penerima.

Musik hanya dimulai saat tombol musik ditekan. Memilih foto membuka pemutar dalam keadaan jeda. **Putar cerita** menjalankan seluruh album. Tombol panah kiri dan kanan berpindah foto, sedangkan Escape menutup pemutar atau editor. Saat tab disembunyikan, cerita berhenti sementara. Musik yang sebelumnya aktif akan dicoba kembali ketika tab dibuka.

## Penyimpanan dan privasi

Aplikasi statis ini tidak memiliki akun, penyimpanan draf permanen, atau layanan unggah foto. Perubahan yang belum disalin hilang saat halaman dimuat ulang. Tautan baru menyimpan teks dan referensi foto di fragmen `#album=`. Isinya tidak dienkripsi. Siapa pun yang menerima tautan dapat membaca atau mengubah salinannya. Pemilik server gambar bisa melihat permintaan foto yang berasal dari browser penerima.

Pakai foto yang boleh dibagikan dan hindari alamat yang memerlukan login atau akan kedaluwarsa. Uji tautan di jendela privat sebelum dikirim. Jika aplikasi pesan memotong tautan panjang, singkat cerita atau kurangi jumlah foto.

Tautan lama seperti [contoh ini](http://127.0.0.1:8080/?name=Alex&title=Hari+Alex&age=20) tetap menerima `name`, `title`, dan `age` (1–130). Isi album selain parameter tersebut mengikuti contoh bawaan.

## Pengembangan

HTML, CSS, dan JavaScript berjalan tanpa framework atau dependensi runtime. Gunakan Node.js 24.2+ dan Chrome untuk pemeriksaan lokal.

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run smoke
```

Build membuat ulang `dist/` dengan berkas situs dan media yang digunakan. Folder ini bisa disajikan oleh hosting statis, termasuk dalam subdirektori. Smoke test membangun ulang situs, menjalankan server lokal sementara, dan menguji Chrome dengan Playwright. Untuk Edge, atur `$env:BROWSER_CHANNEL = 'msedge'` sebelum menjalankannya.

- `js/content.js` menyimpan foto, teks contoh, dan batas isian. Pertahankan ID foto agar tautan yang sudah beredar tetap merujuk gambar yang sama.
- `js/album.js` memvalidasi parameter dan membuat tautan. `js/editor.js` menangani formulir dan penyalinan.
- `js/app.js` menampilkan sampul dan rol film. `js/player.js` mengatur urutan cerita dan timer. `js/media.js` mengelola gambar dan musik.
- `css/style.css` berisi token dan tata letak album. `css/dialogs.css` mengatur pemutar, surat, serta editor.

## Aset dan lisensi

Sampul contoh `pantai.webp` dibuat dengan AI. Lima gambar lain dikompresi dari foto repositori. Musik memakai `audio/ambient-theme.mp3` bawaan. Fraunces, DM Sans, dan Caveat disajikan secara lokal dengan lisensi masing-masing di `fonts/`.

Kode menggunakan [lisensi MIT](LICENSE).
