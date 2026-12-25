# Geometry Dash — Level 1 & Level 2

Game runner ritmis bergaya Geometry Dash: kubus neon berlari otomatis, melompati spike dan platform. Dibuat murni dengan HTML, CSS, dan JavaScript di atas HTML5 Canvas, tanpa dependensi atau aset eksternal. Bagian dari proyek [Retro Game](../../README.md).

## Fitur

- Fisika platformer: gravitasi, lompat dengan `JUMP_V`, tabrakan sisi blok, mendarat di atas platform, dan jatuh bebas dari tepi blok.
- Kubus berputar 90 derajat saat melompat dan mendarat; mendarat di blok atau di tanah memunculkan debu dan memutar kubus ke kelipatan 90 derajat.
- Lari otomatis dengan kecepatan tetap 320 px/detik; kamera mengikuti pemain dengan posisi layar tetap.
- Dua level: Level 1 (6.200 px, sekitar 19 detik) dan Level 2 yang lebih panjang dan lebih sulit (9.400 px, sekitar 29 detik).
- Pemilih level di menu awal; masing-masing level menampilkan progres terbaik yang tersimpan.
- Pencapaian progres terbaik per level: disimpan otomatis ke `localStorage` (`gd-best-1`, `gd-best-2`) setiap kali progres baru melampaui rekor, ditampilkan di HUD sebagai "Terbaik" dan pada tombol pemilih level.
- Gagal di Level 2 tidak mengembalikan pemain ke Level 1: percobaan diulang dari awal Level 2 dengan progres 0%, sedangkan rekor terbaik tetap tersimpan.
- Menyelesaikan Level 1 menawarkan lanjut ke Level 2; menyelesaikan Level 2 menampilkan layar kemenangan akhir.
- HUD: level (`1/2` atau `2/2`), terbaik, jumlah percobaan, dan progres persen.
- Overlay menu, jeda, game over (menampilkan posisi gagal, terbaik, dan percobaan), serta layar kemenangan dengan konfeti dan melodi.
- Efek visual: latar parallax dengan bentuk geometris, glow neon, jejak partikel kubus, ledakan saat gagal, getaran layar, dan kilatan.
- Efek suara sintetis via Web Audio API dengan tombol on/off.
- Kontrol keyboard dan layar sentuh (tap/tahan), serta otomatis dijeda saat tab tidak aktif.

## Cara Menjalankan

Buka `index.html` di folder ini langsung di browser modern, atau lewat menu utama di `index.html` root proyek. Tidak perlu server atau build step.

Catatan: halaman ini memiliki skrip kecil di `<head>` yang menormalkan URL tanpa garis miring di akhir (misalnya `/games/geometry-dash` dari server dengan clean URLs) menjadi `/games/geometry-dash/` agar `style.css` dan `game.js` tetap termuat.

## Kontrol

| Aksi | Keyboard | Layar Sentuh |
| --- | --- | --- |
| Lompat | `Spasi`, `↑`, atau `W` | Tap layar |
| Lompat beruntun | Tahan tombol lompat | Tahan layar |
| Mulai / coba lagi / lanjut level | `Spasi` / `Enter` atau tombol | Tombol overlay |
| Jeda / lanjut | `Esc` atau `P` | Tombol overlay |
| Pilih level | Klik tombol Level 1 / Level 2 di menu | Tap tombol level |
| Kembali ke menu | Tautan "Menu" di HUD | Tautan "Menu" di HUD |

Menekan tombol lompat saat masih di tanah akan melompat; menahannya membuat kubus langsung melompat lagi setiap kali mendarat (auto-hop).

## Aturan

- Kubus berlari otomatis ke kanan. Hindari spike dan jangan menabrak sisi blok.
- Menabrak spike atau sisi blok mengakhiri percobaan; jumlah percobaan bertambah setiap mulai/coba lagi.
- Mendarat di atas blok atau melompati blok sama-sama diperbolehkan.
- Mencapai ujung kanan level (garis finish) menyelesaikan level tersebut.
- Setelah Level 1 selesai, tombol overlay menjadi "Lanjut ke Level 2" dan memulai Level 2 dari awal dengan percobaan baru.
- Jika gagal di level mana pun (termasuk Level 2), tombol "Coba Lagi" mengulang level yang sama dari awal; di Level 2 pemain tetap di Level 2, bukan kembali ke Level 1.
- Setelah Level 2 selesai, muncul layar "KAMU MENANG!" dengan tombol "Main Lagi" yang memulai kembali dari Level 1.
- Progres terbaik tiap level disimpan terpisah: rincian baru dicatat saat persentase progres melebihi rekor sebelumnya; progres percobaan baru tidak menghapus rekor.
- Tidak ada nyawa atau poin: tantangannya adalah menyelesaikan level dalam sesedikit mungkin percobaan.

### Level

| Level | Panjang | Perkiraan durasi | Solids | Spikes | Keterangan |
| --- | --- | --- | --- | --- | --- |
| 1 | 6.200 px | ~19 detik | 7 | 16 | Pola dasar dan pengenalan blok, tangga, blok melayang |
| 2 | 9.400 px | ~29 detik | 10 | 38 | Lebih panjang dan lebih sulit: spike lebih rapat, tangga tiga tingkat, platform dengan deretan spike di bawahnya |

## Desain Level

Semua level didefinisikan pada konstanta `LEVELS` di `game.js`; setiap level berisi `length`, `solids` (persegi panjang padat), dan `spikes` (segitiga dengan titik alas `base`). Koordinat dalam piksel dunia; tanah berada di `y = 360`.

### Level 1

| Bagian | Posisi x | Isi |
| --- | --- | --- |
| Pemanasan | 800, 1080, 1360 | Tiga spike tunggal |
| Spike ganda | 1640–1680 | Dua spike berdampingan |
| Blok pertama | 2080–2160 | Blok tanah, bisa dipakai mendarat atau dilewati |
| Blok & spike | 2440, 2800–2880 | Spike tunggal lalu blok tanah |
| Tangga | 3160–3400 | Blok dua tingkat: pijakan 40 px lalu 80 px |
| Spike & kombo | 3640, 3960–4080 | Spike tunggal, lalu spike-blok-spike |
| Spike tripel | 4400–4480 | Tiga spike berdampingan |
| Blok melayang | 4800–4960 | Platform 80 px di atas tanah |
| Spike & blok ber-spike | 5240, 5600–5680 | Spike tunggal, lalu blok dengan spike di atasnya |
| Garis akhir | 5950–5990, 6200 | Dua spike terakhir, lalu finish |

### Level 2

| Bagian | Posisi x | Isi |
| --- | --- | --- |
| Pemanasan rapat | 700, 930, 1160, 1390 | Empat spike tunggal berjarak lebih dekat |
| Spike ganda & tripel | 1700–1740, 2140–2220 | Ganda lalu tripel |
| Platform lebar | 2540–2660, 2880, 3180–3340 | Blok 3 sel dan 4 sel yang bisa dipakai mendarat |
| Tangga tiga tingkat | 3900–4340 | Pijakan 40 px, 80 px, lalu 120 px |
| Platform di atas spike | 4920–5120 | Blok melayang 80 px dengan lima spike di bawahnya; harus mendarat di atas platform |
| Kombo lanjutan | 5400–5440, 5760–5840, 6180–6260 | Spike ganda, spike-blok-spike, lalu tripel |
| Blok melayang & blok ber-spike | 6540–6700, 6960, 7280–7360 | Platform melayang, spike, lalu blok dengan spike di atasnya |
| Bagian padat | 7640–7680, 8000–8080, 8380–8500, 8660 | Ganda, tripel, spike-blok-spike berjarak rapat |
| Penutup | 8840–8880, 9160–9240, 9400 | Ganda, tripel, lalu finish |

Kecepatan 320 px/detik, gravitasi 2900 px/detik², dan kecepatan lompat -900 px/detik menghasilkan tinggi lompatan sekitar 140 px dan jarak lompatan sekitar 199 px (sekitar 5 sel 40 px), cukup untuk melewati spike tripel dan kombo blok-spike. Kelayakan kedua level diverifikasi dengan pencarian otomatis atas seluruh kemungkinan input lompat.

## Struktur

```text
games/geometry-dash/
├── index.html   # Markup HUD, pemilih level, dan overlay
├── style.css    # Tampilan neon dan layout responsif
├── game.js      # Level, fisika, render, input, audio
└── README.md    # Dokumentasi
```

## Arsitektur Singkat

- **Konstanta & level** — ukuran kanvas logis 800x450, `GROUND_Y`, `SPEED`, `GRAVITY`, `JUMP_V`, array `LEVELS` (dua level), `LEVEL_INTROS`, dan `level()` yang mengembalikan level aktif.
- **State** — objek `state` menyimpan mode (`menu`, `playing`, `paused`, `over`, `win`), `level` aktif, `attempts`, `progress`, `best` serta `bestByLevel`, data pemain (`x`, `y`, `vy`, `onGround`, `rot`), kamera, partikel, dan efek; `input.jump` menyimpan status tombol lompat yang ditahan.
- **Alur level** — `setLevel(n)` menyiapkan level dan memuat rekor tersimpan, `chooseLevel(n)` menangani pemilih level di menu, `startRun()` memulai percobaan level aktif, `confirmAction()` menentukan aksi tombol utama (mulai, lanjut level, coba lagi, jeda).
- **Rekor progres** — `loadBest(n)` dan `saveBest(n, value)` membaca/menulis persentase terbaik ke `localStorage`; `update()` memperbarui rekor setiap persen baru melampaui rekor, `die()` dan `win()` menyimpan pencapaian akhir.
- **Fisika** — `physicsStep(dt)` dijalankan dengan sub-langkah maksimal 1/120 detik: lompat, gravitasi, resolusi tabrakan blok (mendarat, terbentur kepala, atau menabrak sisi), tanah, rotasi, dan pemeriksaan spike serta finish.
- **Update & render** — `update(dt)` memperbarui fisika, kamera, progres HUD, rekor, dan partikel; `draw()` menggambar latar parallax, tanah bergrid, garis finish, blok, spike, partikel, dan kubus pemain dengan `devicePixelRatio`.
- **Audio** — `beep()` membuat nada singkat Web Audio API; tidak ada file suara.

### Konstanta Penting

| Konstanta | Nilai | Keterangan |
| --- | --- | --- |
| `W` / `H` | `800` / `450` | Ukuran logis canvas (16:9) |
| `GROUND_Y` | `360` | Posisi permukaan tanah |
| `PLAYER_SIZE` | `36` | Ukuran kubus pemain |
| `PLAYER_SCREEN_X` | `160` | Posisi horizontal pemain di layar |
| `SPEED` | `320` | Kecepatan lari (px/detik) |
| `GRAVITY` | `2900` | Percepatan gravitasi (px/detik²) |
| `JUMP_V` | `-900` | Kecepatan awal lompatan (px/detik) |
| `LEVELS` | 2 level | Definisi level; `length` 6200 (Level 1) dan 9400 (Level 2) |
| `STORAGE_PREFIX` | `gd-best-` | Awalan kunci `localStorage` rekor progres (`gd-best-1`, `gd-best-2`) |

## Kompatibilitas Browser

Target browser modern yang mendukung Canvas 2D, `requestAnimationFrame`, pointer events, Web Audio API, `aspect-ratio`, `dvh`, dan `localStorage`.
