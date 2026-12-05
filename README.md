# EditCut

**EditCut** adalah editor video gratis berbasis web yang berjalan langsung di browser — tanpa instalasi, tanpa akun, dan tanpa watermark.

EditCut adalah aplikasi orisinal yang terinspirasi fungsi editor video populer. Aplikasi ini tidak menggunakan nama, logo, atau aset CapCut.

## Tampilan ala CapCut

Tata letaknya dibuat seperti editor video profesional:

- **Bar atas tipis:** nama EditCut di kiri, status dan tombol **Ekspor Video** di kanan.
- **Toolbar kiri vertikal:** menu Media, Teks, Filter, Musik, dan Kecepatan. Klik satu menu untuk menampilkan panel yang sesuai di sebelah kanan.
- **Area preview besar di tengah:** video, teks overlay, dan kontrol putar / seek di bawahnya.
- **Panel properti di kanan:** pengaturan dari menu yang sedang dipilih.
- **Timeline lebar di bawah:** track Video (dengan area trim dan gagang seret) dan track Teks (chip teks overlay yang sedang dipakai).
- **Tema gelap elegan** dengan aksen emas lembut `#d2af62`. Di layar kecil (≤960px) toolbar berubah menjadi baris horizontal di atas, lalu panel dan timeline menumpuk dengan rapi.

## Fitur

- **Upload video** dari perangkat dan tampilkan di preview utama.
- **Putar / jeda**, atur posisi pemutaran, tampilkan durasi dan waktu saat ini.
- **Trim:** atur titik awal dan akhir lewat slider di timeline, gagang seret, atau input angka (detik). Preview dan ekspor hanya memakai rentang trim.
- **Timeline dua track:** track Video dan track Teks, lengkap dengan playhead.
- **Teks overlay:** tambah teks, pilih posisi (atas, tengah, bawah, kiri/kanan), ukuran, dan warna. Teks tampil di atas video dan bisa dihapus satu per satu.
- **Terjemah Teks:** terjemahkan teks ke berbagai bahasa lalu pakai hasilnya sebagai teks overlay (lihat bagian di bawah).
- **Filter video:** Normal, Hitam-Putih, Sepia, Kontras Tinggi, Hangat, dan Dingin. Filter diterapkan di preview dan hasil ekspor.
- **Kecepatan putar:** 0.5x, 1x, 1.5x, 2x.
- **Volume dan mute** untuk video.
- **Musik latar:** upload file audio, diputar bersama video, dengan volume musik terpisah.
- **Ekspor video:** merekam hasil preview (video + teks + filter) menjadi file `.webm` yang diunduh otomatis.

## Cara Pakai

1. Buka `index.html` di browser modern (Chrome atau Edge terbaru disarankan).
2. Klik **Pilih Video**, lalu pilih file video dari perangkatmu (umumnya MP4 atau WebM).
3. Tekan tombol putar, lalu atur trim di timeline bila perlu.
4. Gunakan toolbar kiri untuk membuka panel: **Media** (video & volume), **Teks** (teks overlay & terjemahan), **Filter**, **Musik**, atau **Kecepatan**.
5. Klik **Ekspor Video** dan tunggu sampai unduhan `editcut-export.webm` selesai. Jangan menutup tab selama ekspor.

Semua pemrosesan video dilakukan lokal di browser. Videomu tidak diunggah ke server mana pun.

## Terjemah Teks

Panel **Teks** berisi kartu **Terjemah Teks**:

1. Tulis atau tempel teks di kolom **Teks sumber** (maksimal 500 karakter).
2. Pilih bahasa sumber: **Otomatis**, Indonesia, atau Inggris.
   - Mode Otomatis mendeteksi sederhana: jika teks mengandung kata-kata umum Bahasa Indonesia (misalnya *yang, dan, dengan, untuk, adalah*), dianggap Bahasa Indonesia; jika tidak, dianggap Bahasa Inggris.
3. Pilih bahasa tujuan: Indonesia, Inggris, Melayu, Jawa, Sunda, Arab, Jepang, Korea, Mandarin, Spanyol, Prancis, atau Jerman.
4. Klik **Terjemahkan**. Hasilnya muncul di kolom **Hasil terjemahan**.
5. Klik **Pakai sebagai Teks Overlay** untuk menambahkan hasil terjemahan ke video, memakai posisi, ukuran, dan warna teks yang sedang dipilih di panel Teks. Atau klik **Salin Hasil** untuk menyalinnya.

### Cara kerja

Terjemahan dilakukan langsung dari browser lewat `fetch` ke API gratis **MyMemory** (`https://api.mymemory.translated.net/get?q=<teks>&langpair=<sumber>|<tujuan>`), tanpa kunci API dan tanpa server sendiri.

### Batasan API gratis

- **Perlu internet** — tanpa koneksi internet, terjemahan gagal dan aplikasi menampilkan pesan error berbahasa Indonesia yang jelas.
- **Kuota harian** — API gratis MyMemory memiliki batas pemakaian harian dan batas panjang teks per permintaan. Jika kuota habis atau teks terlalu panjang, aplikasi menampilkan pesan error dan menyarankan untuk mencoba lagi nanti atau memakai teks yang lebih pendek.
- **Kualitas terjemahan** bergantung pada penyedia layanan; bahasa yang jarang dipakai (misalnya Jawa dan Sunda) bisa menghasilkan terjemahan yang kurang akurat atau tidak didukung, dan API akan mengembalikan pesan error yang ditampilkan di aplikasi.
- **Teks sumber tidak dikirim ke server EditCut** — teks dikirim langsung dari browsermu ke API MyMemory.

## Cara Deploy ke GitHub Pages

Repo yang disarankan: **`editcut`**.

1. Buat repo baru di GitHub bernama `editcut`.
2. Unggah keempat file ini ke repo tersebut:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `README.md`
3. Di GitHub, buka **Settings → Pages**.
4. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu beberapa saat, lalu buka alamat GitHub Pages yang diberikan GitHub, misalnya:
   `https://<username>.github.io/editcut/`

Karena aplikasi ini hanya file statis (HTML/CSS/JS tanpa build step dan tanpa dependensi eksternal berbayar), GitHub Pages bisa langsung menayangkannya.

## Struktur File

```text
editcut/
├── index.html   # Struktur halaman EditCut (layout ala CapCut + panel Terjemah Teks)
├── styles.css   # Tema gelap elegan, toolbar kiri, panel kanan, timeline dua track
├── app.js       # Logika editor: trim, teks, terjemah, filter, musik, ekspor
└── README.md    # Dokumentasi ini
```

## Batasan Ekspor

- Hasil ekspor berformat **`.webm`** (format yang didukung `MediaRecorder` di browser), bukan MP4.
- Ekspor merekam preview melalui canvas secara real-time, jadi durasi ekspor kurang-lebih sama dengan durasi trim dibagi kecepatan putar.
- Suara video diusahakan ikut terekam bila browser mengizinkan `captureStream`. Musik latar dicoba dicampur lewat Web Audio, tetapi **musik mungkin tidak ikut tercampur di semua browser**. Bila suara tidak ikut, hasil ekspor tetap berisi video, filter, dan teks.
- Kualitas ekspor dibatasi sampai lebar maksimum 1280 piksel agar prosesnya tetap ringan di browser.

## Teknologi

- Vanilla HTML, CSS, dan JavaScript — tanpa framework, tanpa build step, tanpa dependensi eksternal berbayar.
- API browser yang dipakai: `<video>`, `<audio>`, `canvas.captureStream`, `MediaRecorder`, dan Web Audio API (untuk pencampuran musik saat ekspor).
- Terjemahan: API gratis MyMemory lewat `fetch` (butuh internet, tanpa kunci).
