# E-SPPD Dinas Kesehatan Kota Tangerang Selatan (Laravel PHP 8.3 & MySQL Lokal)

Aplikasi pengelolaan **Surat Perintah Perjalanan Dinas (SPPD)**, **Belanja Jasa Jalan/E-Tol**, **Kontrol Pagu Anggaran (UP, TUP & TUP per Kodring)**, serta pencetakan dokumen resmi (**SI Bank BJB, Nota Dinas NDPP, NPD Review UP/TUP, dan Taktis 20%**) berbasis **Laravel (PHP 8.3)** dengan penyimpanan database **MySQL Lokal (`127.0.0.1:3306`)** dan antarmuka **Tema Putih Elegan & Responsif**.

---

## Fitur Utama

1. **Database MySQL Lokal (`127.0.0.1:3306`)**
   - `users`: Autentikasi pengguna (Laravel Breeze + dukungan Google ID & Dev Login).
   - `pegawai`: Master data pegawai (NIP, Nama EYD & tanpa gelar, Jabatan, Golongan, No. Rekening BJB, Bidang, Unit Kerja, NPWP).
   - `sppd`: Data transaksi SPPD Dalam Daerah, Luar Daerah, dan Belanja Jasa Jalan/E-Tol.
   - `pagu_configs`: Konfigurasi Pagu UP, Pagu TUP, Pagu Triwulan, Pagu Trimester, rincian NPD Review, dan kuota perjalanan pegawai.
   - `pagu_kodring`: Limit anggaran per kegiatan kodring (`5.1.02.02.01.0054`, `5.1.02.04.001.00001`, `5.1.02.04.001.00003`) untuk **TUP**, **Transport**, dan **BBM**.

2. **Autentikasi & Tombol Mode Testing Lokal (Dev)**
   - Login menggunakan Email & Password (**Laravel Breeze**).
   - Tombol **"⚡ Masuk Mode Testing Lokal (Dev)"** muncul secara otomatis **hanya pada lingkungan localhost (`127.0.0.1` / `localhost`)** dan langsung mengautentikasi user tes (`herdiansyah.sukmana14@gmail.com`) ke sesi Laravel tanpa terjadi *redirect* bolak-balik.

3. **Logika Bisnis & Validasi Anggaran**
   - **Pagu TUP & TUP per Kegiatan Kodring:** Kartu indikator Pagu TUP tersendiri di dashboard serta input Pagu TUP per Kodring di modal pengaturan anggaran.
   - **Indikator Merah Transport + BBM:** Otomatis memberi warna merah dan peringatan pada form, tabel, dan hasil cetakan apabila total `Biaya Transport + Biaya BBM` melebihi standar biaya PP kota/kabupaten tujuan.
   - **Switch Alert Duplikat NIP / Nama Pegawai:** Memberikan dialog peringatan dan konfirmasi ketika pegawai dengan NIP atau Nama yang sama diinput melakukan perjalanan dinas.
   - **Urutan Tampilan & Output:**
     - Pada layar tabel aplikasi: diurutkan dari **input terbaru ke terlama** (*descending*).
     - Pada output cetakan / export Excel: diurutkan dari **terlama ke terbaru** (*ascending*).
   - **Kartu Ringkasan Dinamis:** 5 kartu statistik di bagian atas menampilkan total berdasarkan **hasil filter aktif** (Kelompok UP/TUP, Jenis Belanja, Unit Kerja/Bidang, dan kata kunci pencarian).

---

## Persyaratan Sistem

- **PHP** >= 8.3 (mis. `C:\xampp\php\php.exe`) dengan ekstensi `pdo_mysql`, `mbstring`, `openssl`, `zip`.
- **Composer** 2.x
- **MySQL / MariaDB** berjalan pada `127.0.0.1` port `3306`
- **Node.js & NPM** (opsional, untuk kompilasi aset tambahan)

---

## Langkah-Langkah Instalasi & Menjalankan di Lokal

### 1. Instal Dependensi PHP (Composer)
```powershell
C:\xampp\php\php.exe -d extension=zip C:\xampp\php\composer.phar install
```

### 2. Instal Dependensi Front-End (NPM - Opsional)
```powershell
npm install
```

### 3. Konfigurasi File `.env`
Salin `.env.example` ke `.env` (sudah dikonfigurasi otomatis):
```ini
APP_NAME="E-SPPD Dinkes Tangsel"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=esppd_dinkes
DB_USERNAME=root
DB_PASSWORD=

DEV_MODE=true
```

Generate application key jika belum ada:
```powershell
C:\xampp\php\php.exe artisan key:generate
```

### 4. Buat Database, Jalankan Migrasi & Seeder
Pastikan service MySQL di XAMPP (`127.0.0.1:3306`) sudah aktif, lalu jalankan:
```powershell
C:\xampp\mysql\bin\mysql.exe -u root -h 127.0.0.1 -P 3306 -e "CREATE DATABASE IF NOT EXISTS esppd_dinkes CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
C:\xampp\php\php.exe artisan migrate:fresh --seed
```
> **Catatan Seeder:** `DatabaseSeeder` secara otomatis mengimpor **3.099 data Master Pegawai**, **152 data transaksi SPPD**, konfigurasi Pagu & TUP per Kodring, serta akun pengguna:
> - Email: `herdiansyah.sukmana14@gmail.com` | Password: `password123`
> - Email: `admin@dinkes.tangsel.go.id` | Password: `admin123`

### 5. Jalankan Server Aplikasi
```powershell
C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8000
```
Buka di browser: **[http://127.0.0.1:8000](http://127.0.0.1:8000)**

---

## Endpoint API CRUD (`routes/api.php`)

| Resource | Endpoint | Controller | Keterangan |
|----------|----------|------------|------------|
| Master Pegawai | `GET/POST/PUT/DELETE /api/pegawai` | `Api\PegawaiController` | `apiResource` CRUD Master Pegawai |
| Transaksi SPPD | `GET/POST/PUT/DELETE /api/sppd` | `Api\SppdController` | `apiResource` CRUD SPPD & Validasi Pagu |
| Cek Duplikat Pegawai | `POST /api/sppd/check-duplicate` | `Api\SppdController@checkDuplicate` | Cek riwayat keberangkatan NIP/Nama yang sama |
| Konfigurasi Pagu | `GET/POST/PUT/DELETE /api/pagu` | `Api\PaguController` | `apiResource` Pagu UP, TUP, Triwulan & Trimester |
| Limit Pagu Kodring | `GET/POST/PUT/DELETE /api/pagu-kodring` | `Api\PaguController` | `apiResource` Limit TUP, Transport, BBM per Kodring |

---

## Menjalankan Pengujian (Feature Tests)

Untuk memverifikasi CRUD Pegawai & SPPD, relasi Eloquent (`Pegawai hasMany Sppd`), validasi batas Pagu/TUP per Kodring, penanda merah Transport+BBM, deteksi alert duplikat NIP/Nama, serta login Mode Testing Lokal (Dev):

```powershell
C:\xampp\php\php.exe artisan test --filter=SppdMigrationFeatureTest
```
