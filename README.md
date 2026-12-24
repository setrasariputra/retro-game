# Snake — Neon Arcade

Game Snake modern berbasis HTML5 Canvas dengan tampilan neon, animasi halus, efek suara, dan dukungan layar sentuh. Dibuat murni dengan HTML, CSS, dan JavaScript tanpa dependensi atau proses build.

## Fitur

- Rendering HTML5 Canvas dengan interpolasi gerakan antar-grid sehingga pergerakan ular halus di 60fps.
- Tema neon: segmen ular bergradasi cyan ke violet, glow, grid latar, partikel saat makan, flash, dan screen shake.
- Skor dan rekor terbaik (disimpan di `localStorage` dengan kunci `snake-best`).
- Kecepatan naik bertahap setiap makanan dimakan (dari 140ms sampai minimum 72ms per langkah).
- Bonus diamond emas muncul setiap 5 makanan: bernilai 50 poin, memiliki batas waktu 8 detik, dan menampilkan cincin hitung mundur.
- Kontrol keyboard, swipe untuk layar sentuh, serta tombol jeda.
- Overlay menu, jeda, dan game over yang responsif; game otomatis dijeda saat tab tidak aktif.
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
| Jeda / lanjut | `Spasi` atau `Esc` | Tombol pada overlay |
| Mulai cepat | Tekan tombol arah | - |

Input belok diantrikan hingga 2 arah dan arah kebalikan langsung ditolak, sehingga belokan cepat tetap responsif.

## Aturan dan Skor

- Ular bergerak satu sel pada grid 20x20.
- Makanan biasa: +10 poin, ular bertambah panjang, kecepatan meningkat.
- Bonus diamond emas: +50 poin, muncul setiap 5 makanan dan hilang setelah 8 detik.
- Permainan berakhir jika kepala ular menabrak dinding atau tubuhnya sendiri.
- Rekor terbaik diperbarui otomatis saat skor melampaui rekor sebelumnya dan tetap tersimpan setelah browser ditutup.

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

- **Konfigurasi** — konstanta grid, ukuran canvas, kecepatan, dan aturan bonus di bagian atas file.
- **State** — objek `state` menyimpan mode (`menu`, `playing`, `paused`, `over`), posisi ular (`snake`, `prev`), arah, antrean belokan, makanan, bonus, skor, partikel, dan efek.
- **Game loop** — `frame()` dijalankan dengan `requestAnimationFrame`, memakai akumulator waktu untuk langkah logika (`step()`) dan interpolasi `acc / stepMs` untuk render.
- **Render** — `draw()` menggambar latar, grid, makanan, ular, dan partikel; canvas diskalakan sesuai `devicePixelRatio`.
- **Input** — handler `keydown` untuk keyboard dan `pointerdown`/`pointerup` untuk swipe.
- **Audio** — `beep()` membuat nada singkat dengan Web Audio API tanpa file suara eksternal.

### Konstanta Penting

| Konstanta | Nilai | Keterangan |
| --- | --- | --- |
| `GRID` | `20` | Jumlah sel per sisi |
| `SIZE` | `480` | Ukuran logis canvas (px) |
| `CELL` | `24` | Ukuran satu sel (`SIZE / GRID`) |
| `BASE_STEP` | `140` | Interval awal per langkah (ms) |
| `MIN_STEP` | `72` | Interval tercepat (ms) |
| `BONUS_EVERY` | `5` | Bonus muncul setiap N makanan |
| `BONUS_TTL` | `8000` | Durasi bonus (ms) |
| `STORAGE_KEY` | `snake-best` | Kunci penyimpanan rekor di `localStorage` |

## Kompatibilitas Browser

Target browser modern yang mendukung Canvas 2D, `requestAnimationFrame`, pointer events, Web Audio API, `aspect-ratio`, dan `dvh`. Efek suara dibuat malas saat interaksi pertama sesuai kebijakan autoplay browser.
