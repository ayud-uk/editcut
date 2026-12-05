# EditCut

**EditCut** adalah editor video gratis berbasis web yang berjalan langsung di browser — tanpa instalasi, tanpa akun, dan tanpa watermark.

EditCut adalah aplikasi orisinal yang terinspirasi fungsi editor video populer. Aplikasi ini tidak menggunakan nama, logo, atau aset CapCut.

## Fitur

- **Upload video** dari perangkat dan tampilkan di preview utama.
- **Putar / jeda**, atur posisi pemutaran, tampilkan durasi dan waktu saat ini.
- **Trim:** atur titik awal dan akhir lewat slider di timeline, gagang seret, atau input angka (detik). Preview dan ekspor hanya memakai rentang trim.
- **Timeline sederhana** di bawah preview yang menunjukkan durasi, area trim, dan posisi putar (playhead).
- **Teks overlay:** tambah teks, pilih posisi (atas, tengah, bawah, kiri/kanan), ukuran, dan warna. Teks tampil di atas video dan bisa dihapus satu per satu.
- **Filter video:** Normal, Hitam-Putih, Sepia, Kontras Tinggi, Hangat, dan Dingin. Filter diterapkan di preview dan hasil ekspor.
- **Kecepatan putar:** 0.5x, 1x, 1.5x, 2x.
- **Volume dan mute** untuk video.
- **Musik latar:** upload file audio, diputar bersama video, dengan volume musik terpisah.
- **Ekspor video:** merekam hasil preview (video + teks + filter) menjadi file `.webm` yang diunduh otomatis.
- **Tampilan editor video:** header, area preview di tengah, panel kontrol di samping/bawah, dan timeline di bawah. Responsif untuk layar kecil, tema gelap yang bersih dan modern.

## Cara Pakai

1. Buka `index.html` di browser modern (Chrome atau Edge terbaru disarankan).
2. Klik **Pilih Video**, lalu pilih file video dari perangkatmu (umumnya MP4 atau WebM).
3. Tekan tombol putar, lalu atur trim di timeline bila perlu.
4. Tambahkan teks, pilih filter, atur kecepatan dan volume, dan tambahkan musik latar bila mau.
5. Klik **Ekspor Video** dan tunggu sampai unduhan `editcut-export.webm` selesai. Jangan menutup tab selama ekspor.

Semua pemrosesan dilakukan lokal di browser. Videomu tidak diunggah ke server mana pun.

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

Karena aplikasi ini hanya file statis (HTML/CSS/JS tanpa build step dan tanpa dependensi eksternal), GitHub Pages bisa langsung menayangkannya.

## Struktur File

```text
editcut/
├── index.html   # Struktur halaman EditCut
├── styles.css   # Tema gelap dan tata letak responsif
├── app.js       # Logika editor: trim, teks, filter, musik, ekspor
└── README.md    # Dokumentasi ini
```

## Batasan Ekspor

- Hasil ekspor berformat **`.webm`** (format yang didukung `MediaRecorder` di browser), bukan MP4.
- Ekspor merekam preview melalui canvas secara real-time, jadi durasi ekspor kurang-lebih sama dengan durasi trim dibagi kecepatan putar.
- Suara video diusahakan ikut terekam bila browser mengizinkan `captureStream`. Musik latar dicoba dicampur lewat Web Audio, tetapi **musik mungkin tidak ikut tercampur di semua browser**. Bila suara tidak ikut, hasil ekspor tetap berisi video, filter, dan teks.
- Kualitas ekspor dibatasi sampai lebar maksimum 1280 piksel agar prosesnya tetap ringan di browser.

## Teknologi

- Vanilla HTML, CSS, dan JavaScript — tanpa framework, tanpa build step, tanpa dependensi eksternal.
- API browser yang dipakai: `<video>`, `<audio>`, `canvas.captureStream`, `MediaRecorder`, dan Web Audio API (untuk pencampuran musik saat ekspor).
