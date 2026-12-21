# Cafinity

### Peta Kafe & Spot Nugas Yogyakarta

Cafinity adalah aplikasi pemetaan tempat nugas yang membantu mahasiswa menemukan kafe, warmindo, dan perpustakaan di Yogyakarta. Pengguna dapat melihat rekomendasi, mencari spot berdasarkan kategori dan suasana, menjelajahi lokasi lewat peta interaktif, serta menambahkan spot baru untuk komunitas.

## a. Nama Produk

**Cafinity** — *Peta Kafe & Spot Nugas Yogyakarta*.

## b. Deskripsi Produk

Cafinity menyatukan informasi tempat nugas yang sebelumnya tersebar ke dalam satu aplikasi mobile-first. Setiap spot memiliki kategori, alamat, catatan fasilitas, status suasana, dan koordinat yang dapat dilihat melalui peta.

Fitur utama produk:

- **Beranda** menampilkan ringkasan jumlah spot, sebaran kategori, status suasana, dan rekomendasi tempat nugas.
- **Daftar Spot** menyediakan pencarian, filter kategori, serta detail alamat, suasana, dan catatan fasilitas.
- **Tambah Point** memungkinkan pengguna membagikan spot baru beserta kategori, status, alamat, catatan, dan koordinat.
- **Peta Interaktif** menampilkan marker berwarna sesuai kategori, filter kategori, legenda, serta detail spot saat marker dipilih.
- **Pilih Titik di Peta** membantu pengguna menentukan koordinat dengan mengetuk peta atau menggeser pin. Spot yang tersimpan juga dapat diedit dan dihapus.

## c. Komponen Pembangun Produk

### Teknologi

| Komponen | Teknologi | Peran |
|---|---|---|
| Antarmuka aplikasi | Angular 22, Ionic 9, TypeScript, SCSS | Membangun halaman, komponen UI, navigasi tab, formulir, dan tema aplikasi. |
| Peta | Leaflet 1.9.4 | Menampilkan marker, popup, filter, kontrol layer, serta pemilihan titik dengan klik atau drag. |
| Penyimpanan data | Firebase Realtime Database (Firebase JS SDK 13) | Menyimpan dan membaca koleksi `points` secara terpusat. |
| Peta dasar | OpenStreetMap dan Esri World Imagery | Menyediakan tile peta jalan dan citra satelit. |
| Ikon | Ionicons | Menyediakan ikon antarmuka dan kategori spot. |
| Pembungkus mobile | Capacitor 8 | Menyiapkan aplikasi agar dapat dibungkus sebagai aplikasi Android/iOS. Folder platform native belum disertakan di repositori ini. |
| Build dan pengujian | Angular CLI, esbuild, Vitest, jsdom, ESLint | Build produksi, unit test, dan pemeriksaan kualitas kode. |

### Komponen aplikasi

| Komponen | Lokasi | Fungsi |
|---|---|---|
| `AppComponent` | `src/app/app.component.*` | Menampilkan splash screen sebagai overlay startup dan mengelola `ion-router-outlet`. |
| `SplashscreenComponent` | `src/app/splashscreen/` | Tampilan branding Cafinity saat aplikasi dimulai. |
| `TabsPage` | `src/app/tabs/` | Navigasi utama: Beranda, Daftar Spot, Tambah, dan Peta. |
| `Tab1Page` | `src/app/tab1/` | Beranda: ringkasan data dan rekomendasi spot. |
| `Tab2Page` | `src/app/tab2/` | Daftar Spot: pencarian, filter, edit, dan hapus spot. |
| `Tab3Page` | `src/app/tab3/` | Form Tambah Spot. |
| `CreatepointPage` | `src/app/createpoint/` | Pemilihan titik di peta dan penyimpanan spot baru. |
| `EditpointPage` | `src/app/editpoint/` | Pengeditan detail dan koordinat spot. |
| `MapsPage` | `src/app/maps/` | Peta interaktif dan popup detail spot. |
| `DataService` | `src/app/data.service.ts` | Akses Firebase, fallback data contoh, validasi koordinat, dan operasi CRUD. |
| `firebase.service.ts` | `src/app/firebase.service.ts` | Inisialisasi aplikasi Firebase dan koneksi Realtime Database. |

## d. Sumber Data

### 1. Firebase Realtime Database

Data utama disimpan pada node `points` di Firebase Realtime Database. Aplikasi melakukan operasi baca (`get`), tambah (`push`), ubah (`update`), dan hapus (`remove`) melalui `DataService`.

| Field | Tipe | Keterangan |
|---|---|---|
| `name` | string | Nama tempat. |
| `category` | string | Salah satu dari `Kafe`, `Warmindo`, atau `Perpustakaan`. |
| `status` | string | Salah satu dari `Buka`, `Sepi`, atau `Ramai`. |
| `address` | string | Alamat atau area spot. |
| `notes` | string | Catatan fasilitas, misalnya WiFi, colokan, atau suasana. |
| `coordinates` | string | Latitude dan longitude dalam format `lat, lng`. |

Konfigurasi proyek Firebase berada di `src/environments/environment.ts` dan `src/environments/environment.prod.ts`. Konfigurasi web Firebase bersifat client-side; untuk produksi, atur Firebase Security Rules agar hanya pengguna yang berwenang dapat menulis data.

### 2. Data contoh lokal

`src/app/data.service.ts` menyediakan lima spot contoh Yogyakarta pada konstanta `DUMMY_JOGJA_SPOTS`:

- Ekologi Desk & Coffee
- Cosan Coffee Kotabaru
- Burjo Borneo Seturan
- Warmindo Kedai Solusi
- Perpustakaan Pusat UGM

Data contoh digunakan untuk tampilan instan saat aplikasi dibuka dan sebagai fallback ketika Realtime Database kosong atau tidak dapat diakses. Tombol **Simpan** pada banner data contoh menyalin kelima spot tersebut ke Firebase. Spot yang sudah tersimpan di Firebase akan menggantikan data contoh.

### 3. Tile peta

- **OpenStreetMap** (`tile.openstreetmap.org`) sebagai peta dasar utama.
- **Esri World Imagery** sebagai pilihan citra satelit pada halaman pemilihan dan pengeditan titik.

### Catatan data suasana

Status `Buka`, `Sepi`, dan `Ramai` merupakan informasi yang diisi oleh pengguna, bukan hasil pemantauan keramaian secara real-time. Karena itu, status perlu diperbarui agar tetap relevan.

## e. Tangkapan Layar Komponen Penting Produk

Tampilan berikut diambil dari build produksi aplikasi pada viewport mobile `390 × 844`.

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/01-splash-screen.png" width="240" alt="Splash screen Cafinity"><br>
      <b>Splash Screen</b><br>Branding saat aplikasi dimulai.
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/02-beranda.png" width="240" alt="Beranda Cafinity"><br>
      <b>Beranda</b><br>Ringkasan dan rekomendasi spot.
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/03-daftar-spot.png" width="240" alt="Daftar Spot Cafinity"><br>
      <b>Daftar Spot</b><br>Pencarian, filter, dan detail spot.
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/04-tambah-point.png" width="240" alt="Form Tambah Point Cafinity"><br>
      <b>Tambah Point</b><br>Formulir spot baru.
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/05-peta-interaktif.png" width="240" alt="Peta Interaktif Cafinity"><br>
      <b>Peta Interaktif</b><br>Marker kategori, filter, dan legenda.
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/06-pilih-titik-peta.png" width="240" alt="Pemilihan titik di peta"><br>
      <b>Pemilihan Titik</b><br>Ketuk peta atau geser pin lokasi.
    </td>
  </tr>
</table>

## Menjalankan Proyek

Prasyarat: Node.js 24 dan npm. Proyek ini diuji dengan Node.js `24.22.1` dan npm `11.x`.

```bash
git clone https://github.com/Asendedd/pgpbl-ionic-26.git
cd pgpbl-ionic-26
npm ci
npm start
```

Server pengembangan berjalan di `http://localhost:4200`.

### Build

```bash
npm run build
```

Hasil build produksi ditulis ke folder `www/`.

### Unit test

```bash
npm test -- --watch=false
```

### Menyiapkan platform Capacitor (opsional)

Repositori ini belum menyertakan folder `android/` atau `ios/`. Setelah platform ditambahkan, sinkronkan hasil build web dengan perintah berikut.

```bash
npx cap add android
npm run build
npx cap sync android
```

## Struktur Direktori

```text
pgpbl-ionic-26/
├── docs/screenshots/       # Tangkapan layar untuk README
├── resources/              # Aset sumber ikon dan splash
├── src/
│   ├── app/
│   │   ├── createpoint/    # Tambah spot melalui peta
│   │   ├── editpoint/      # Edit spot dan lokasi
│   │   ├── maps/           # Peta interaktif
│   │   ├── splashscreen/   # Komponen splash screen
│   │   ├── tab1/           # Beranda
│   │   ├── tab2/           # Daftar Spot
│   │   ├── tab3/           # Form Tambah Point
│   │   ├── tabs/           # Navigasi bawah
│   │   ├── data.service.ts # Akses data dan fallback demo
│   │   └── firebase.service.ts
│   ├── assets/             # Ikon dan aset aplikasi
│   ├── environments/       # Konfigurasi Firebase
│   ├── theme/              # Variabel warna
│   ├── global.scss         # Gaya global
│   └── index.html
├── capacitor.config.ts
├── ionic.config.json
├── package.json
└── angular.json
```
