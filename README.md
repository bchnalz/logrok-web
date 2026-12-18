# logrok-web

Versi web baru **LOG-ROK** (Log Rekam Operasional Komputer) dengan tampilan bergaya [jejakanakmagang](https://github.com/bchnalz/jejakanakmagang) (teal, mint, salmon). Fitur dan datanya mengikuti
[bchnalz/logrok](https://github.com/bchnalz/logrok), tetapi tampilannya dibuat ulang sebagai dashboard biasa: tanpa peta
sprite pool 1/pool 2 dan tanpa gaya visual aplikasi aslinya. Untuk sekarang semua data adalah **data dummy** yang dibuat di
browser untuk **150 PC** di 14 unit dan 3 gedung, lalu bergerak sendiri setiap 3,5 detik, jadi belum tersambung ke server LOG-ROK.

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
| Ringkasan | Angka utama, kartu Hari ini per gedung, grafik jumlah PC menyala 24 jam/7 hari, tabel 7 hari per unit, daftar PC ≥24 jam, aktivitas langsung, masalah terbanyak |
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
| `src/components/ui/` | Komponen shadcn/ui (new-york v4) yang disesuaikan ke tema teal/mint/salmon |
| `src/components/bp/` | Komponen dashboard: kartu panel, kartu angka, angka bergerak, segmented filter, collapse, skeleton, daftar data |
| `src/pages/` | Satu file per halaman, dimuat terpisah (code-split) |

## Desain

- **Gaya**: meniru tata letak jejakanakmagang. Palet *Miami Nights*: teal #0f4953 untuk judul dan tabel, mint untuk pilihan
  aktif, salmon untuk aksi utama dan peringatan, kuning untuk tingkat sedang. Kartu putih bersudut 16 px dengan bayangan lembut,
  tombol berbentuk pil, chip kecil untuk status.
- **Huruf**: Plus Jakarta Sans, angka memakai *tabular numbers*.
- **Desktop**: sidebar putih tetap (bisa diciutkan) dengan tombol Cari PC, menu berpenanda mint, dan kartu petugas di bawah.
- **Mobile**: header gradasi mint ke merah muda, tab bar bawah dengan pil yang melebar saat aktif, menu Lainnya sebagai sheet.
- **Animasi**: perpindahan menu (pil penanda meluncur), transisi halaman yang larut dari blur, skeleton saat
  memuat, collapse, modal/sheet, grafik yang tergambar, dan angka yang bergulir ke nilai baru (berwarna sesaat sesuai arah
  perubahan). Semua mengikuti `prefers-reduced-motion`.
- **Tampilan HP**: tabel berubah jadi kartu, detail PC jadi *bottom sheet*, area aman iPhone.
- **PWA**: manifest + service worker (`vite-plugin-pwa`), font disimpan lokal sehingga bisa dibuka offline.
