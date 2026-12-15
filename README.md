# logrok-web

Versi web baru **LOG-ROK** (Log Rekam Operasional Komputer) dengan tampilan *blueprint*. Fitur dan datanya mengikuti
[bchnalz/logrok](https://github.com/bchnalz/logrok), tetapi tampilannya dibuat ulang sebagai dashboard biasa: tanpa peta
sprite pool 1/pool 2 dan tanpa gaya visual aplikasi aslinya. Untuk sekarang semua data adalah **data dummy** yang dibuat di
browser dan bergerak sendiri setiap 3,5 detik, jadi belum tersambung ke server LOG-ROK.

## Menjalankan

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # hasil di dist/ (statis, bisa di-host di mana saja)
npm run preview   # coba hasil build + PWA di http://localhost:4173
```

Aplikasi memakai `HashRouter` dan `base: "./"`, jadi `dist/` bisa ditaruh di subfolder mana pun tanpa pengaturan server.

## Halaman

| Halaman | Isi |
|---|---|
| Ringkasan | Angka utama, grafik jumlah PC menyala 24 jam/7 hari, status per unit, daftar PC ≥24 jam, aktivitas langsung, masalah terbanyak |
| Online / Offline | Semua PC dengan saringan (menyala, mati, perlu tindakan, pelayanan), urut per kolom |
| PC Bermasalah | Masalah dikelompokkan per jenis dan tingkat, bisa dibuka-tutup |
| Tiket | Papan Baru / Dikerjakan / Selesai; ambil dan selesaikan tiket |
| Inventaris | Spesifikasi, grafik usia perangkat, saringan HDD / RAM kecil / usia ≥5 tahun |
| Jaringan | Waktu tanggap gateway/server/internet, paket hilang, IP bentrok |
| Keamanan | Kepatuhan antivirus, update, lisensi, blokir flashdisk, versi agent |
| Detail PC | Terbuka sebagai modal (desktop) atau *bottom sheet* (HP) lewat `?pc=MAC`: CPU/RAM/disk langsung, masalah, peran PC, spesifikasi, riwayat nyala per jam, grafik CPU |

Tekan <kbd>/</kbd> di mana saja untuk mencari PC.

## Struktur

| Folder | Isi |
|---|---|
| `src/data/` | Tipe data, pembuat data dummy (`generate.ts`), aturan tanda & masalah (`derive.ts`, mengikuti `app.py`), dan simulasi langsung (`store.tsx`) |
| `src/components/ui/` | Komponen shadcn/ui (new-york v4) yang disesuaikan ke tema blueprint |
| `src/components/bp/` | Komponen khas blueprint: panel, angka bergerak, segmented filter, collapse, skeleton, daftar data |
| `src/pages/` | Satu file per halaman, dimuat terpisah (code-split) |

## Desain

- **Blueprint**: kertas biru prusia dengan grid 8/40 px, garis putih kapur, sudut registrasi di panel, isian arsir untuk grafik.
  Cyan hanya untuk aksi dan pilihan; hijau, kuning, merah hanya untuk status.
- **Huruf**: Archivo (semi-condensed) untuk UI, JetBrains Mono hanya untuk data mesin (IP, MAC, serial, angka ukuran).
- **Animasi**: perpindahan menu (kotak penanda meluncur + garis *plotter* di atas halaman), transisi halaman, skeleton saat
  memuat, collapse, modal/sheet, grafik yang tergambar, dan angka yang bergulir ke nilai baru (berwarna sesaat sesuai arah
  perubahan). Semua mengikuti `prefers-reduced-motion`.
- **Mobile**: tab bar bawah + menu Lainnya, tabel berubah jadi kartu, detail PC jadi *bottom sheet*, area aman iPhone.
- **PWA**: manifest + service worker (`vite-plugin-pwa`), font disimpan lokal sehingga bisa dibuka offline.
