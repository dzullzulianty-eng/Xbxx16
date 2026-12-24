# Rumah Terakhir — Three.js Horror Environment

Prototype pembangunan lingkungan horror **Hutan Wanasetra** dan rumah tua milik Nenek Ratmi.

## Stage 01 — Structural Blockout

Fokus tahap ini adalah geometri arsitektur yang dapat diperiksa dalam 3D:
- Tapak rumah 18 × 14 meter dan halaman 30 × 26 meter.
- Lantai dasar, dinding luar/dalam, pintu yang bisa dibuka, jendela berkaca, atap yang bisa disembunyikan, dan dek lantai dua dengan lubang tangga.
- Ruang tamu, foyer, area tangga, kamar Nenek, kamar anak, lorong utama, kamar mandi, ruang makan, pantry, dan dapur.
- Jalur belakang dari dapur ke halaman, pagar, sumur, gudang, dan pepohonan.
- Kamera orbit untuk inspeksi; tombol tampak atas dan mode dinding transparan.
- Denah dan koneksi ruangan disimpan sebagai data terpusat agar ukuran dan bukaan tidak tersebar di banyak file.

## Ukuran dasar

- Skala: 1 unit Three.js = 1 meter.
- Rumah: 18 m (barat–timur) × 14 m (selatan–utara).
- Tinggi dinding lantai dasar: 3,2 m.
- Tebal dinding luar: 0,25 m.
- Tebal dinding dalam: 0,15 m.
- Pintu utama: 1,15 × 2,20 m.
- Pintu interior: umumnya 0,90 × 2,10 m.
- Halaman: 30 × 26 m.
- Selatan = depan rumah; utara = belakang rumah.

## Menjalankan

Tidak memerlukan proses build untuk prototipe ini. Buka index.html melalui server statis (misalnya GitHub Pages atau server lokal). Browser harus dapat memuat modul Three.js dari CDN, sehingga koneksi internet diperlukan saat pertama kali membuka.

## Kontrol inspeksi

- Seret: putar kamera.
- Cubit / scroll: zoom.
- Ketuk pintu: buka atau tutup.
- Atap: tampil/sembunyikan atap.
- Dinding: aktif/nonaktif mode transparan pada dinding luar.
- Lantai atas: tampil/sembunyikan dek lantai dua dan area bordes tangga.
- Tampak atas: lihat susunan ruangan dari atas.
- Reset kamera: kembali ke sudut pandang awal.

## Tahap berikutnya

1. Lengkapi ruang lantai dua, kamar keluarga, penyimpanan, dan loteng.
2. Tambahkan collision dan navigasi karakter.
3. Tambahkan material kayu tua, kaca kotor, lumut, kerusakan, dan furnitur.
4. Tambahkan pencahayaan horror, audio, dan AI Nenek Ratmi.

> Tahap ini adalah blockout struktural. Belum termasuk AI, gameplay pengejaran, atau dekorasi penuh.
