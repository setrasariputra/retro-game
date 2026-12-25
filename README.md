# Retro Game

Kumpulan game arcade modern berbasis HTML5 Canvas. Semua game dibuat murni dengan HTML, CSS, dan JavaScript tanpa dependensi, aset eksternal, maupun proses build.

## Daftar Game

| Game | Status | Lokasi | Dokumentasi |
| --- | --- | --- | --- |
| Snake | Bisa dimainkan | `games/snake/` | [games/snake/README.md](games/snake/README.md) |
| Geometry Dash (2 Level) | Bisa dimainkan | `games/geometry-dash/` | [games/geometry-dash/README.md](games/geometry-dash/README.md) |

## Cara Menjalankan

Buka `index.html` di root proyek menggunakan browser modern (Chrome, Edge, Firefox, Safari). Halaman menu akan menampilkan pilihan game.

Setiap game juga bisa dibuka langsung, misalnya `games/snake/index.html` atau `games/geometry-dash/index.html`.

Opsional, jalankan lewat server statis:

```bash
npx serve .
# atau
python -m http.server 8000
```

Catatan kompatibilitas server:

- Tautan kartu di menu memakai URL direktori (`games/snake/`, `games/geometry-dash/`) agar aman di server dengan *clean URLs* seperti `npx serve`; saat dibuka langsung lewat `file://`, `menu.js` otomatis mengubahnya menjadi `.../index.html`.
- Setiap halaman game memiliki skrip kecil di `<head>` yang menormalkan URL tanpa garis miring di akhir (misalnya `/games/snake` dari redirect clean URL) menjadi `/games/snake/`, sehingga `style.css` dan `game.js` tetap termuat dari folder yang benar.
- Server statis standar yang menyajikan `index.html` untuk URL direktori (python http.server, Live Server, nginx, serve) semuanya didukung.

## Menu Utama

`index.html` di root adalah halaman pemilihan game:

- Kartu game yang bisa dimainkan mengarah ke halaman game masing-masing.
- Kartu game yang belum tersedia ditandai "Segera hadir" dan tidak bisa dibuka.
- Tekan `1` untuk membuka Snake, `2` untuk Geometry Dash, atau klik kartunya.
- Tampilan responsif dengan tema neon yang sama seperti game.

## Struktur Proyek

```text
retro-game/
├── index.html          # Menu pilihan game
├── style.css           # Tampilan menu
├── menu.js             # Interaksi menu (shortcut, feedback kartu)
├── games/
│   ├── snake/          # Game Snake lengkap beserta dokumentasinya
│   │   ├── index.html
│   │   ├── style.css
│   │   ├── game.js
│   │   └── README.md
│   └── geometry-dash/  # Game Geometry Dash Level 1 beserta dokumentasinya
│       ├── index.html
│       ├── style.css
│       ├── game.js
│       └── README.md
└── README.md           # Dokumentasi utama
```

## Daftar Game

### Snake

Arcade klasik dengan ular neon yang bisa menembus keempat sisi papan. Tiga level dengan target 500, 1000, dan 1500 poin, rintangan di Level 2 dan 3, retry level dengan skor awal, bonus diamond, dan rekor terbaik. Detail lengkap di [games/snake/README.md](games/snake/README.md).

### Geometry Dash — Level 1 & Level 2

Runner otomatis: kubus neon melompati spike, blok, tangga, dan blok melayang. Level 1 sepanjang 6.200 px, Level 2 lebih panjang dan lebih sulit (9.400 px) dengan spike lebih rapat, tangga tiga tingkat, dan platform di atas deretan spike. Kontrol lompat dengan Spasi/atas/W atau tap; tahan untuk lompat beruntun. Ada pemilih level di menu, penghitung percobaan, progres persen, rekor progres terbaik per level yang tersimpan di `localStorage`, jeda, retry level yang sama dari awal jika gagal (termasuk Level 2), serta layar kemenangan. Detail lengkap di [games/geometry-dash/README.md](games/geometry-dash/README.md).

## Menambah Game Baru

1. Buat folder baru di `games/`, misalnya `games/game-baru/`.
2. Letakkan `index.html` beserta aset game di folder tersebut; gunakan path relatif agar tetap jalan saat dibuka langsung dari file.
3. Tambahkan kartu baru di `index.html` root dengan tautan direktori `<a class="card" href="games/game-baru/">` dan badge "Bisa dimainkan" (menambah entri baru di objek `gameLinks` pada `menu.js` untuk shortcut tombol angka); kartu "Segera hadir" bisa dipakai sebagai placeholder sebelum game siap.
4. Salin skrip penormal URL di `<head>` halaman game (lihat `games/snake/index.html`) agar aset tetap termuat saat server memakai clean URLs.
5. Tambahkan dokumentasi game di folder game dan perbarui tabel daftar game di README ini.
