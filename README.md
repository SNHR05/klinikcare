# Express MySQL Starter

Project ini menggunakan Express.js, MySQL, session login admin, RBAC 3 level, dan activity logging.

## Role

- `Admin`
- `Moderator`
- `User`

## Setup database

1. Jalankan file `database/schema.sql` ke MySQL
2. Pastikan konfigurasi pada `.env` sesuai

## Menjalankan project

1. Copy `.env.example` menjadi `.env`
2. Isi konfigurasi database MySQL
3. Jalankan:

```bash
npm install
npm run dev
```

## Login admin

- URL: `http://localhost:3000/admin/login`
- Admin: `admin@example.com` / `admin123`
- Moderator: `moderator@example.com` / `admin123`
- User: `user@example.com` / `admin123`

## Endpoint penting

- `GET /api/health`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/admin/users` hanya `Admin`
- `GET /api/admin/logs` hanya `Admin`
- `GET /api/moderation/reports` untuk `Admin` dan `Moderator`
- `GET /api/user/home` untuk semua role login

## Logging

Log aktivitas disimpan pada tabel `activity_logs` dengan data:

- `user`
- `action`
- `waktu`
