# Snake — Neon Arcade

Game Snake modern berbasis HTML5 Canvas dengan tampilan neon, animasi halus, efek suara, dan dukungan layar sentuh. Dibuat murni dengan HTML, CSS, dan JavaScript tanpa dependensi atau proses build.

## Fitur

- Rendering HTML5 Canvas dengan interpolasi gerakan antar-grid sehingga pergerakan ular halus di 60fps.
- Ular dapat menembus keempat sisi papan (wrap-around): keluar dari satu sisi akan muncul di sisi seberangnya, dengan animasi yang melintas batas papan.
- Tema neon: segmen ular bergradasi cyan ke violet, glow, grid latar, partikel saat makan, flash, dan screen shake.
- Skor dan rekor terbaik (disimpan di `localStorage` dengan kunci `snake-best`).
- Tiga level dengan target poin bertingkat: Level 1 (500), Level 2 (1000), Level 3 (1500 untuk menang).
- Level 2 menghadirkan rintangan, Level 3 menghadirkan rintangan yang jauh lebih banyak; menabrak rintangan mengakhiri permainan.
- Gagal di Level 2 atau Level 3 tidak mengulang dari Level 1: level diulang dari awal dengan poin dikembalikan ke skor awal level tersebut (Level 2: 500, Level 3: 1000).
- Layar transisi antar level, serta layar kemenangan dengan kembang api dan melodi kemenangan.
- Kecepatan naik bertahap setiap makanan dimakan dan dasar kecepatan meningkat per level (140ms, 122ms, 106ms, minimum 72ms per langkah).
- Bonus diamond emas muncul setiap 5 makanan: bernilai 50 poin, memiliki batas waktu 8 detik, dan menampilkan cincin hitung mundur.
- Indikator level di HUD, kontrol keyboard, swipe untuk layar sentuh, serta tombol jeda.
- Overlay menu, transisi level, jeda, game over, dan kemenangan yang responsif; game otomatis dijeda saat tab tidak aktif.
- Efek suara sintetis via Web Audio API dengan tombol on/off.

## Cara Menjalankan

Buka langsung `index.html` di browser modern (Chrome, Edge, Firefox, Safari). Tidak perlu server lokal, instalasi, atau build step.

Opsional, jalankan lewat server statis:

```bash
npx serve .
# atau
python -m http.server 8000
```

## Kontrol

| Aksi | Keyboard | Layar Sentuh |
| --- | --- | --- |
| Gerak | Panah atau `W` `A` `S` `D` | Geser (swipe) ke arah yang diinginkan |
| Mulai / Main lagi | `Enter` atau `Spasi` | Tombol pada overlay |
| Mulai level berikutnya | `Enter` atau `Spasi` | Tombol pada overlay |
| Jeda / lanjut | `Spasi` atau `Esc` | Tombol pada overlay |
| Mulai cepat | Tekan tombol arah | - |

Input belok diantrikan hingga 2 arah dan arah kebalikan langsung ditolak, sehingga belokan cepat tetap responsif.

## Aturan dan Skor

- Ular bergerak satu sel pada grid 20x20.
- Sisi kiri, kanan, atas, dan bawah papan dapat ditembus: ular yang keluar dari satu sisi akan muncul di sisi seberangnya pada baris atau kolom yang sama.
- Makanan biasa: +10 poin, ular bertambah panjang, kecepatan meningkat.
- Bonus diamond emas: +50 poin, muncul setiap 5 makanan dan hilang setelah 8 detik.
- Skor bersifat kumulatif antar level dan tidak di-reset saat naik level.
- Permainan berakhir jika kepala ular menabrak rintangan (Level 2 dan 3) atau tubuhnya sendiri; dinding papan tidak membunuh ular karena dapat ditembus.
- Jika gagal di Level 1, permainan selesai dan pemain memulai ulang dari Level 1 dengan skor 0.
- Jika gagal di Level 2 atau Level 3, permainan tetap di level tersebut: overlay "GAME OVER" menawarkan "Coba Lagi", ular kembali ke posisi awal, dan skor dikembalikan ke skor awal level (Level 2: 500, Level 3: 1000).
- Rekor terbaik diperbarui otomatis saat skor melampaui rekor sebelumnya dan tetap tersimpan setelah browser ditutup.

### Level

| Level | Skor awal | Target skor | Rintangan | Kecepatan dasar | Hasil saat target tercapai |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 500 | Tidak ada | 140ms | Lanjut ke Level 2 |
| 2 | 500 | 1000 | 20 sel rintangan (4 blok 2x2 dan 2 bar) | 122ms | Lanjut ke Level 3 |
| 3 | 1000 | 1500 | 48 sel rintangan | 106ms | Game selesai, pemain menang |

Saat target poin tercapai, permainan menampilkan overlay level berikutnya dan menempatkan ular kembali di posisi awal. Posisi awal ular dan jalur langkah pertamanya selalu bebas dari rintangan, dan makanan maupun bonus tidak pernah muncul di sel rintangan.

Rintangan dirender sekali ke canvas lapisan terpisah saat level dimuat (blok gelap dengan garis hazard merah dan glow), lalu digambar sebagai satu gambar per frame. Layout rintangan didefinisikan sebagai daftar persegi panjang pada konstanta `LEVELS`.

## Struktur Proyek

```text
snake/
├── index.html   # Markup dan overlay UI
├── style.css    # Tampilan, tema neon, dan layout responsif
├── game.js      # Logika game, rendering canvas, input, dan audio
└── README.md    # Dokumentasi
```

## Arsitektur Singkat

`game.js` tersusun dari beberapa bagian utama:

- **Konfigurasi** — konstanta grid, ukuran canvas, aturan bonus, dan `LEVELS` (target, skor awal, kecepatan dasar, intro, dan layout rintangan tiap level) di bagian atas file.
- **State** — objek `state` menyimpan mode (`menu`, `playing`, `level`, `paused`, `over`, `win`), level aktif, himpunan rintangan (`obstacles`), posisi ular (`snake`, `prev`), arah, antrean belokan, makanan, bonus, skor, partikel, dan efek.
- **Alur level** — `advanceLevel()` menyiapkan level berikutnya dan overlay transisi, `retryLevel()` mengulang level aktif dengan skor awal level saat gagal di Level 2/3, `beginLevel()` memulai permainan level, `win()` menampilkan layar kemenangan, `die()` menangani game over atau retry sesuai level.
- **Game loop** — `frame()` dijalankan dengan `requestAnimationFrame`, memakai akumulator waktu untuk langkah logika (`step()`) dan interpolasi `acc / stepMs` untuk render.
- **Render** — `draw()` menggambar latar, grid, lapisan rintangan, makanan, ular, dan partikel; canvas diskalakan sesuai `devicePixelRatio`. `drawSnake()` memakai `wrappedDelta()` dan `wrappedCoords()` agar segmen yang melintasi batas papan digambar halus di kedua sisi.
- **Input** — handler `keydown` untuk keyboard dan `pointerdown`/`pointerup` untuk swipe.
- **Audio** — `beep()` membuat nada singkat dengan Web Audio API tanpa file suara eksternal.

### Konstanta Penting

| Konstanta | Nilai | Keterangan |
| --- | --- | --- |
| `GRID` | `20` | Jumlah sel per sisi |
| `SIZE` | `480` | Ukuran logis canvas (px) |
| `CELL` | `24` | Ukuran satu sel (`SIZE / GRID`) |
| `MIN_STEP` | `72` | Interval tercepat (ms) |
| `LEVELS` | 3 level | Target skor, kecepatan dasar, dan layout rintangan per level |
| `BONUS_EVERY` | `5` | Bonus muncul setiap N makanan |
| `BONUS_TTL` | `8000` | Durasi bonus (ms) |
| `STORAGE_KEY` | `snake-best` | Kunci penyimpanan rekor di `localStorage` |

## Kompatibilitas Browser

Target browser modern yang mendukung Canvas 2D, `requestAnimationFrame`, pointer events, Web Audio API, `aspect-ratio`, dan `dvh`. Efek suara dibuat malas saat interaksi pertama sesuai kebijakan autoplay browser.
