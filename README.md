# Simulator Mengemudi Indonesia

Game 3D untuk berlatih mengemudi motor dan mobil, matic maupun manual, di jalanan Indonesia. Dibuat untuk pemula dan dimainkan langsung di peramban, di PC maupun HP.

![Motor kopling menanjak di Jl. Kelok Enam](gambar/kelok-enam.jpg)

| Perbaikan jalan dengan petugas buka-tutup | Tampilan di HP |
| --- | --- |
| ![Mobil melewati perbaikan jalan](gambar/perbaikan-jalan.jpg) | <img src="gambar/hp.jpg" alt="Tampilan di HP tegak" width="260"> |

## Isi permainan

- **5 kendaraan:** motor matic, motor bebek, motor kopling, mobil matic, dan mobil manual.
- **17 pelajaran**, dari mengenal kendaraan di lapangan latihan sampai menyetir malam hari di kota. Pelajaran parkir khusus untuk mobil.
- **Ujian**, dan **jalan bebas** dengan pilihan lokasi, waktu, cuaca, keramaian, dan banyaknya rintangan.
- **Rintangan:** tanjakan curam dan berhenti di tengahnya, jalan berkelok yang naik turun, longsor, macet, perbaikan jalan, jalan licin (air, lumpur, oli, daun basah, kerikil), banjir, lubang, polisi tidur, penyeberang, ternak, truk mogok, motor lawan arah, dan rel kereta.

## Cara menjalankan

Unduh atau klon repositori ini, lalu buka `index.html` di peramban. Tidak ada yang perlu dipasang atau dirakit.

Kalau ingin membukanya dari HP lewat jaringan yang sama, jalankan server sederhana di foldernya:

```bash
python3 -m http.server 8000
```

Lalu buka `http://<alamat-IP-komputer>:8000` di HP.

Permainan butuh internet untuk memuat Three.js dan huruf dari CDN. Tekstur dan gambar langit sudah ada di dalam folder ini.

### Dipasang di GitHub Pages

Buka **Settings → Pages**, pilih **Deploy from a branch**, lalu pilih cabang `main` dan folder `/ (root)`. Untuk akun GitHub gratis, repositorinya harus publik.

## Tingkat kendali

Bisa diganti kapan saja di Setelan.

| Tingkat | Gigi dan kopling | Setir dan rem |
| --- | --- | --- |
| **Mudah** (bawaan) | Otomatis | Menjaga lajur, melambat sebelum tikungan, berbelok mengikuti sein, dan rem menahan saat berhenti |
| **Sedang** | Gigi dipindah sendiri, kopling otomatis | Setir dibantu lurus, roda tidak terkunci |
| **Realistis** | Gigi dan kopling diatur sendiri | Tanpa bantuan, rem depan dan belakang motor terpisah |

## Kendali di PC

Gas dan rem punya dua posisi yang jelas, setengah dan penuh. Kopling cukup sekali tekan dan tetap di posisinya.

| Tombol | Fungsi |
| --- | --- |
| `↑` | Gas setengah |
| `Shift` + `↑` | Gas penuh. Bisa juga ketuk `↑` dua kali lalu tahan |
| `↓` | Rem setengah |
| `Spasi` | Rem penuh |
| `←` `→` | Setir |
| `Enter` | Langkah berikutnya: helm atau sabuk, standar atau rem tangan, starter |
| `Q` `E` | Sein kiri dan kanan |
| `R` | Mundur |
| `K` | Ganti kamera |
| `L` | Lampu dekat, jauh, lalu mati |
| `H` | Klakson |
| `,` `.` `/` | Tengok kiri, kanan, belakang |
| `J` | Lampu hazard |
| `I` | Nyalakan atau matikan mesin |
| `T` | Kembali ke jalan |
| `Esc` | Jeda |

`W` `A` `S` `D` juga bisa dipakai menggantikan tombol panah. Seret layar dengan tetikus untuk melihat sekeliling.

Di tingkat Sedang dan Realistis, kendaraan bergigi memakai tombol tambahan:

| Tombol | Fungsi |
| --- | --- |
| `E` `Q` | Gigi naik dan turun |
| `1` sampai `6` | Langsung ke gigi itu |
| `Z` `V` | Sein kiri dan kanan |
| `C` | Kopling penuh atau lepas (Realistis) |
| `X` | Setengah kopling (Realistis) |

Untuk motor di tingkat Realistis, `↓` adalah rem belakang dan `Spasi` rem depan. Tambahkan `Shift` untuk rem depan yang lebih kuat.

## Kendali di HP

- **Setir:** letakkan jari di mana saja pada bidang setir, lalu geser. Di Setelan bisa diganti menjadi tombol kiri dan kanan atau memiringkan HP.
- **Gas dan rem:** bagian bawah pedal berarti setengah, bagian atas berarti penuh.
- **Tombol kuning:** langkah berikutnya, misalnya memakai helm atau menyalakan mesin.
- **Kopling** (Realistis): tiga tombol, yaitu penuh, setengah, dan lepas.
- Klakson, lampu, kamera, dan tengok ada di laci supaya layar tidak penuh.

## Susunan berkas

`index.html` berisi tampilan dan memuat skrip di folder `js` secara berurutan.

| Bagian | Berkas |
| --- | --- |
| Alat bantu, bentuk, dan bahan | `util`, `bentuk`, `bahan`, `papan`, `data-tekstur`, `data-langit` |
| Dunia | `jaringan`, `dunia`, `flora`, `bangunan`, `rintangan`, `hambatan` |
| Kendaraan | `fisika`, `model`, `mobil`, `pemain`, `suara` |
| Lalu lintas dan kejadian | `lalin`, `kejadian` |
| Permainan | `kendali`, `aturan`, `pelajaran`, `hud`, `menu`, `utama` |
| Gambar | `mesin`, `gambar` |

## Catatan

- Ini alat latihan, bukan pengganti kursus mengemudi atau ujian SIM. Nilai dan batas lulusnya dibuat untuk permainan ini.
- Pasal dan denda mengikuti rumusan asli [UU Nomor 22 Tahun 2009](https://id.wikisource.org/wiki/Undang-Undang_Republik_Indonesia_Nomor_22_Tahun_2009). Perubahan setelahnya belum diperiksa.
- Sudah diuji di Chromium dengan ukuran layar PC dan HP. Belum diuji di HP sungguhan, dengan sensor miring, atau dengan gamepad.

## Kredit

- [Three.js](https://threejs.org) 0.170, lisensi MIT.
- Tekstur dan foto langit dari [Poly Haven](https://polyhaven.com), CC0.
- Huruf [Overpass](https://fonts.google.com/specimen/Overpass) dan [Anton](https://fonts.google.com/specimen/Anton) dari Google Fonts.
