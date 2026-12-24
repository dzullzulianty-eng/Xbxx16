# Blueprint Struktur Rumah Nenek Ratmi — Stage 01

Dokumen ini adalah spesifikasi geometri yang dipakai oleh `src/layout.js`. Jangan mengubah koordinat di `structure.js` secara terpisah; ubah sumber data layout agar geometri, bukaan, dan audit tetap sinkron.

## 1. Sistem koordinat

- Satu unit Three.js = satu meter.
- Sumbu X: barat ke timur.
- Sumbu Z: utara ke selatan.
- Depan rumah / selatan: Z positif.
- Belakang rumah / utara: Z negatif.
- Tengah tapak rumah: (0, 0, 0).
- Batas dinding luar: X = -9 sampai +9, Z = -7 sampai +7.
- Tapak rumah: 18 × 14 m.
- Lahan halaman: 30 × 26 m; pagar berada di X = ±15 dan Z = ±13.

## 2. Parameter konstruksi

| Bagian | Ukuran |
|---|---:|
| Lebar luar rumah | 18,00 m |
| Panjang luar rumah | 14,00 m |
| Tinggi dinding lantai dasar | 3,20 m |
| Tebal dinding luar | 0,25 m |
| Tebal dinding dalam | 0,15 m |
| Tebal pelat lantai | 0,20 m |
| Pintu utama | 1,15 × 2,20 m |
| Pintu interior standar | 0,85–0,95 × 2,00–2,10 m |
| Jendela standar | 1,50–1,70 m lebar; ambang 1,00 m |
| Jendela kamar mandi | 1,20 × 0,55 m; ambang 1,65 m |
| Tangga | 18 kenaikan; total tinggi 3,20 m |
| Tinggi riser tangga | ±0,178 m |
| Kedalaman pijakan tangga | 0,28 m |
| Lebar tangga | 1,15 m |

## 3. Koordinat zona lantai dasar

Rentang koordinat adalah batas area lantai bersih sebelum dekorasi. Ukuran dihitung dari selisih batas X dan Z.

| ID | Zona | X min–max | Z min–max | Ukuran bersih |
|---|---|---|---|---:|
| living | Ruang tamu | -8,75…-3,00 | 2,15…6,75 | 5,75 × 4,60 m |
| foyer | Foyer | -3,00…3,00 | 2,15…6,75 | 6,00 × 4,60 m |
| stairs | Area tangga | 3,00…8,75 | 2,15…6,75 | 5,75 × 4,60 m |
| grandma | Kamar Nenek | -8,75…-1,35 | -2,35…1,95 | 7,40 × 4,30 m |
| main-hall | Lorong utama | -1,25…1,25 | -6,75…1,95 | 2,50 × 8,70 m |
| east-passage | Lorong samping | 1,35…4,25 | -2,35…1,95 | 2,90 × 4,30 m |
| bathroom | Kamar mandi | 4,45…8,75 | -0,05…1,95 | 4,30 × 2,00 m |
| dining | Ruang makan | 4,45…8,75 | -2,35…-0,25 | 4,30 × 2,10 m |
| child | Kamar anak | -8,75…-1,35 | -6,75…-2,55 | 7,40 × 4,20 m |
| rear-passage | Lorong belakang | 1,35…3,00 | -6,75…-2,55 | 1,65 × 4,20 m |
| pantry | Pantry | 3,20…5,25 | -6,75…-2,55 | 2,05 × 4,20 m |
| kitchen | Dapur | 5,45…8,75 | -6,75…-2,55 | 3,30 × 4,20 m |

Jumlah luas zona lantai terdaftar: **224,65 m²**. Angka ini menjumlahkan zona ruang dan lorong yang didefinisikan; bukan luas tapak luar dan bukan luas efektif setelah furnitur.

## 4. Koneksi pintu

| ID | Dari | Ke | Lebar |
|---|---|---|---:|
| D01 | Halaman depan | Foyer | 1,15 m |
| D02 | Ruang tamu | Foyer | 0,95 m |
| D03 | Foyer | Area tangga | 0,95 m |
| D04 | Foyer | Lorong utama | 1,55 m |
| D05 | Lorong utama | Kamar Nenek | 0,90 m |
| D06 | Lorong utama | Lorong samping | 0,90 m |
| D07 | Lorong samping | Kamar mandi | 0,85 m |
| D08 | Lorong samping | Ruang makan | 0,85 m |
| D09 | Lorong samping | Lorong belakang | 0,95 m |
| D10 | Lorong utama | Kamar anak | 0,90 m |
| D11 | Lorong utama | Lorong belakang | 0,90 m |
| D12 | Lorong belakang | Pantry | 0,85 m |
| D13 | Pantry | Dapur | 0,90 m |
| D14 | Dapur | Halaman belakang | 1,00 m |

### Jalur eksplorasi yang harus tetap terbuka

- Gerbang depan → halaman → D01 → foyer.
- Foyer → D02 → ruang tamu.
- Foyer → D03 → area tangga.
- Foyer → D04 → lorong utama.
- Lorong utama → D05 → kamar Nenek.
- Lorong utama → D10 → kamar anak.
- Lorong utama → D06 → lorong samping → D07 kamar mandi.
- Lorong samping → D08 ruang makan.
- Lorong samping → D09 → lorong belakang.
- Lorong belakang → D12 pantry → D13 dapur → D14 halaman belakang.

D11 memberi akses alternatif ke lorong belakang dari lorong utama.

## 5. Jendela

| ID | Dinding | Ruangan | Ukuran |
|---|---|---|---:|
| W01 | Selatan / depan | Ruang tamu | 1,70 × 1,25 m |
| W02 | Selatan / depan | Area tangga | 1,70 × 1,25 m |
| W03 | Utara / belakang | Kamar anak | 1,50 × 1,25 m |
| W04 | Barat | Ruang tamu | 1,70 × 1,25 m |
| W05 | Barat | Kamar Nenek | 1,60 × 1,25 m |
| W06 | Barat | Kamar anak | 1,70 × 1,25 m |
| W07 | Timur | Area tangga | 1,70 × 1,25 m |
| W08 | Timur | Kamar mandi | 1,20 × 0,55 m |
| W09 | Timur | Ruang makan | 1,50 × 1,25 m |
| W10 | Timur | Dapur | 1,70 × 1,25 m |

Kaca adalah mesh terpisah di dalam lubang dinding, bukan tekstur yang menutup bidang dinding.

## 6. Halaman

- Pagar lahan 30 × 26 m.
- Gerbang depan di sisi selatan, celah sekitar 2,60 m.
- Jalan tanah depan dari pintu utama ke gerbang.
- Sumur tua di belakang-kiri rumah.
- Gudang kayu di belakang-kanan rumah.
- Jalur servis belakang sejajar dengan D14 dan pintu gudang.
- Pepohonan diletakkan di tepi lahan agar tidak menutup pintu, jendela, atau jalur berjalan.

## 7. Dinding pembatas dan penutupan ruangan

Selain empat dinding luar, blokout memiliki segmen dinding interior untuk menutup setiap batas zona yang menghadap ke zona lain atau ke area servis:

- `LIVING-BACK`: menutup sisi belakang ruang tamu.
- `STAIRS-BACK`: menutup sisi belakang area tangga.
- `DINING-REAR`: memisahkan ruang makan dari koridor belakang dan area servis.
- `FOYER-HALL`: membatasi foyer dan lorong utama, dengan bukaan D04.
- `LIVING-FOYER` dan `FOYER-STAIRS`: memisahkan ruang tamu/foyer dan foyer/area tangga.
- `GRANDMA-HALL`, `CHILD-HALL`, `HALL-EAST-PASSAGE`, dan `HALL-REAR-PASSAGE`: membatasi kamar dan lorong utama.
- `EAST-PASSAGE-ROOMS`, `BATH-DINING`, `EAST-PASSAGE-REAR`, `REAR-PASSAGE-PANTRY`, dan `PANTRY-KITCHEN`: membatasi lorong servis, kamar mandi, ruang makan, pantry, dan dapur.

Setiap bukaan pintu/jendela dibuat dengan memecah bidang dinding menjadi segmen kiri/kanan dan bawah/atas. Dengan cara ini bukaan adalah lubang geometri yang nyata, bukan gambar pintu di atas dinding yang utuh.

## 7. Pemeriksaan otomatis saat aplikasi berjalan

`auditLayout()` memeriksa:
1. Semua zona memiliki ukuran positif dan masih berada di dalam batas rumah.
2. Persegi zona tidak saling tumpang tindih.
3. Setiap bukaan mempunyai dinding pemilik dengan arah, koordinat, dan rentang yang cocok.
4. Semua 14 pintu terdaftar; semua 10 jendela terdaftar.
5. Seluruh zona dapat dicapai dari node halaman melalui graf koneksi pintu.

Tahap 01 adalah blockout struktur. Furnitur, detail horror, collision karakter, dan AI Nenek Ratmi belum termasuk.


## 9. Struktur lantai dua — dek dan lubang tangga

Tahap 01 menambahkan dek lantai dua sebagai pemeriksaan hubungan tangga. Dek berada pada elevasi lantai +3,20 m (permukaan atas). Bagian dek dibagi menjadi tiga bidang agar lubang tangga tetap terbuka:

- Dek belakang: membentang di sisi utara rumah.
- Dek depan-barat: membentang di sisi barat area tangga.
- Koridor bordes timur: bidang sempit di sisi timur, tempat anak tangga terakhir bertemu lantai atas.
- Lubang tangga berada kira-kira pada X = 3,15…7,46 m dan Z = 2,15…6,875 m.
- Sisi timur lubang dibiarkan terbuka untuk akses dari anak tangga terakhir ke koridor atas.
- Pagar pengaman dipasang pada sisi barat, utara, dan selatan lubang.

Dek lantai dua disembunyikan secara default agar inspeksi lantai dasar tetap jelas. Gunakan tombol **Lantai atas** untuk menampilkannya. Ruangan lantai dua (kamar keluarga, ruang penyimpanan dan loteng) belum dibangun pada Stage 01.

Tangga menggunakan 18 kenaikan dengan elevasi total 3,20 m. Anak tangga terakhir berakhir pada X = 7,32 m; tepi koridor dek dimulai di X = 7,32 m sehingga tidak ada celah horizontal pada sambungan tersebut.
