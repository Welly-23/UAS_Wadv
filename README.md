# Sistem Booking Kunjungan Apartemen Samesta Mahata Tanjung Barat

Project ini dibuat sebagai tugas Ujian Akhir Semester (UAS) mata kuliah Web Advanced Development. Aplikasi ini digunakan untuk melakukan booking jadwal kunjungan ke show unit Apartemen Samesta Mahata Tanjung Barat secara online.

## Struktur Project

```text
Wadv UAS Mahata/
├── backend/
├── frontend/
├── .gitignore
└── README.md
```

## Persiapan

Sebelum menjalankan project, pastikan sudah menginstal:

- Node.js (disarankan versi LTS)
- npm

---

## Cara Menjalankan Project

### Backend

Masuk ke folder backend.

```bash
cd backend
```

Install semua dependency.

```bash
npm install
```

Buat database menggunakan Prisma.

```bash
npx prisma db push
```

Masukkan data awal.

```bash
npm run prisma:seed
```

Jalankan backend.

```bash
npm run dev
```

Jika berhasil, backend akan berjalan di:

```
http://localhost:5000
```

---

### Frontend

Frontend tidak memerlukan proses instalasi.

Buka file berikut menggunakan browser atau Live Server.

```
frontend/index.html
```

Untuk login sebagai admin, buka:

```
frontend/admin/login.html
```

Akun admin:

- Username : admin
- Password : passwordadmin123

---

## Endpoint API

| Method | Endpoint | Keterangan |
|---------|----------|------------|
| POST | /login | Login admin |
| GET | /unit | Menampilkan data unit |
| POST | /booking | Menambah booking |
| GET | /booking | Menampilkan seluruh booking |
| DELETE | /booking/:id | Menghapus data booking |

---

## Menggunakan MySQL (Opsional)

Jika ingin menggunakan MySQL di WSL, lakukan langkah berikut.

Jalankan MySQL.

```bash
sudo service mysql start
```

Buat database.

```sql
CREATE DATABASE samesta_mahata_db;
```

Ubah provider pada file `backend/prisma/schema.prisma` menjadi:

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

Kemudian ubah isi `DATABASE_URL` pada file `.env`.

Contoh:

```env
DATABASE_URL="mysql://root:password@localhost:3306/samesta_mahata_db"
```

Lalu jalankan kembali:

```bash
npx prisma db push
npm run prisma:seed
npm run dev
```
