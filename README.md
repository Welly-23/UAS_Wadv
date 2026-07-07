# Sistem Booking Kunjungan Apartemen Samesta Mahata Tanjung Barat

Proyek Ujian Akhir Semester (UAS) untuk mata kuliah Web Advanced Development. Aplikasi ini adalah sistem reservasi online terintegrasi untuk calon pembeli apartemen Samesta Mahata Tanjung Barat untuk menjadwalkan kunjungan show unit.

## Struktur Project

```text
Wadv UAS Mahata/
├── backend/                  # Server Node.js + Express + Prisma ORM
│   ├── prisma/               # Skema database & file seed
│   │   ├── schema.prisma     # Definisi model database
│   │   ├── seed.js           # Seed data default (admin & tipe unit)
│   │   └── dev.db            # Database SQLite (dibuat otomatis)
│   ├── src/                  # Source code Express API
│   │   ├── controllers/      # Logika penanganan endpoint
│   │   ├── middleware/       # JWT Authentication middleware
│   │   ├── app.js            # Express application routing
│   │   └── server.js         # Entry point server
│   ├── .env.example          # Template konfigurasi variabel lingkungan
│   ├── .env                  # Variabel lingkungan lokal (diabaikan dari Git)
│   └── package.json          # Package dependencies & scripts
├── frontend/                 # Client UI (HTML, CSS, JS)
│   ├── css/
│   │   └── style.css         # Desain obsidian-gold premium
│   ├── js/
│   │   └── app.js            # Integrasi API client-side untuk pengunjung
│   ├── images/               # Aset gambar apartemen & unit
│   ├── admin/
│   │   ├── login.html        # Form login admin dengan glassmorphism
│   │   ├── dashboard.html    # Panel dashboard manajemen booking
│   │   └── js/
│   │       └── admin.js      # Logika admin (autentikasi JWT & kelola data)
│   └── index.html            # Halaman utama landing page & form booking
├── .gitignore                # Mencegah file kredensial/node_modules ter-commit
└── README.md                 # Dokumentasi panduan instalasi & penggunaan
```

---

## Persyaratan Awal 

Pastikan komputer kamu sudah terinstal:
1. Node.js (Rekomendasi versi LTS 18 atau 20)
2. NPM (Bawaan Node.js)

---

## Langkah Instalasi & Menjalankan Aplikasi

### 1. Jalankan Backend

1. Buka terminal, masuk ke direktori `backend`:
   ```bash
   cd backend
   ```
2. Instal semua package dependensi:
   ```bash
   npm install
   ```
3. Sinkronisasikan database Prisma (Membuat file database SQLite `dev.db` otomatis):
   ```bash
   npx prisma db push
   ```
4. Jalankan *Seeding* untuk mengisi akun Admin dan tipe-tipe unit apartemen default:
   ```bash
   npm run prisma:seed
   ```
5. Jalankan server backend dalam mode pengembangan:
   ```bash
   npm run dev
   ```
   *Server backend akan berjalan di `http://localhost:5000`.*

### 2. Jalankan Frontend

Karena frontend dibuat menggunakan HTML, CSS, dan JavaScript murni (Vanilla), tidak perlu melakukan instalasi tambahan untuk frontend.
1. Cukup buka file `frontend/index.html` langsung di browser Anda (atau klik kanan -> *Open with Live Server* jika menggunakan ekstensi VS Code).
2. Untuk masuk ke Panel Admin:
   - Klik menu **Admin Area** di pojok kanan atas navigasi, atau buka file `frontend/admin/login.html`.
   - Gunakan akun admin default berikut untuk masuk:
     - **Username**: `admin`
     - **Password**: `passwordadmin123`

---

## Spesifikasi REST API & Endpoint

Sesuai dengan proposal kontrak kuliah Anda, berikut adalah daftar endpoint REST API yang telah diimplementasikan:

| Method | Endpoint | Deskripsi | Akses | Proteksi JWT |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/login` | Otentikasi Admin & mendapatkan token JWT | Publik | Tidak |
| **GET** | `/unit` | Menampilkan seluruh daftar tipe unit apartemen | Publik | Tidak |
| **POST** | `/booking` | Mengirim data booking kunjungan baru | Publik | Tidak |
| **GET** | `/booking` | Melihat seluruh data booking yang masuk | Admin | **Ya** (Bearer Token) |
| **DELETE**| `/booking/:id`| Menghapus jadwal booking kunjungan selesai/batal | Admin | **Ya** (Bearer Token) |

---

## Panduan Migrasi ke Database MySQL di WSL

Jika Anda ingin beralih menggunakan database MySQL yang berjalan di terminal WSL, silakan ikuti langkah-langkah mudah berikut tanpa harus mengubah kode aplikasi:

1. Pastikan server MySQL di WSL Anda sudah menyala:
   ```bash
   sudo service mysql start
   ```
2. Masuk ke terminal MySQL dan buat database baru:
   ```sql
   CREATE DATABASE samesta_mahata_db;
   ```
3. Buka file `backend/prisma/schema.prisma` dan ubah provider dari `"sqlite"` menjadi `"mysql"`:
   ```prisma
   datasource db {
     provider = "mysql"
     url      = env("DATABASE_URL")
   }
   ```
4. Buka file konfigurasi `backend/.env` lalu ubah `DATABASE_URL` untuk mengarah ke MySQL WSL Anda:
   ```env
   # Contoh format: mysql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE_NAME]
   DATABASE_URL="mysql://root:password_mysql_kamu@localhost:3306/samesta_mahata_db"
   ```
5. Sinkronkan skema database Prisma ke MySQL Anda:
   ```bash
   npx prisma db push
   ```
6. Jalankan kembali script seeding untuk mengisi ulang data admin dan tipe unit ke database MySQL:
   ```bash
   npm run prisma:seed
   ```
7. Jalankan server kembali:
   ```bash
   npm run dev
   ```
