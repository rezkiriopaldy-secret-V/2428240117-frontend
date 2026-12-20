# 2428240117-frontend — Direktori Kepegawaian (PAW II)

Proyek frontend React + Vite untuk **Kuis 2**, **Kuis 3**, dan **Tugas 4** PAW II yang mengikuti pola arsitektur referensi dosen ([rachmat-nur.gitbook.io/express/react](https://rachmat-nur.gitbook.io/express/react)) dan mengonsumsi RESTful API Tugas 3 (`tugas1-restful-2428240117`).

- **NPM**: `2428240117`
- **Repository**: https://github.com/rezkiriopaldy-secret-V/2428240117-frontend

## Struktur Codebase

```text
2428240117-frontend/
├── index.html
├── vite.config.js           # proxy /api -> http://localhost:3000
├── .env.example             # VITE_APP_NAME, VITE_NPM, VITE_API_URL, VITE_API_KEY
├── package.json
└── src/
    ├── main.jsx             # BrowserRouter + AuthProvider + App
    ├── App.jsx              # Rute /login, /register, Layout (/karyawan, /profil)
    ├── index.css            # Desain Warm Editorial (Paper, Espresso Ink, Terracotta)
    ├── api.js               # Pembungkus Axios + interceptor JWT/API Key + tokenStore + qs()
    ├── auth.jsx             # AuthProvider & useAuth() (login, register, logout, punyaRole)
    ├── useApi.js            # Custom hook GET data dengan reload() dan cleanup race-condition
    ├── components/
    │   ├── Layout.jsx       # Header + badge permanen NPM 2428240117 + Outlet
    │   ├── ErrorBox.jsx     # Tampilan ApiError + daftar detail
    │   ├── Pagination.jsx   # Navigasi halaman reusable
    │   ├── FormDialog.jsx   # Modal <dialog> HTML + validasi klien & nested state
    │   └── WajibLogin.jsx   # Route guard halaman yang mewajibkan login
    └── pages/
        ├── Karyawan.jsx     # Halaman utama: filter URL, sort, pagination, projection, CRUD RBAC
        ├── AuthForm.jsx     # Form bersama Login & Register (nested state alamat.*)
        ├── Login.jsx
        ├── Register.jsx
        └── Profil.jsx       # Halaman wajib login: profil user & inspektor token JWT
```

## Ringkasan Tugas

1. **Kuis 2 — Build Tools (Vite)**: Setup Vite, `.env`, proxy `/api` di `vite.config.js`, React Router, dan tampilan data dari API Tugas 3 (`GET /employees`).
2. **Kuis 3 — Form & Validasi**: Form Register (`/register`) dengan validasi sisi klien & state bersarang (`alamat.jalan`, `alamat.kota`, `alamat.provinsi`, `alamat.kodePos`) serta Form Karyawan (`FormDialog`) dengan validasi sisi klien & state bersarang (`kontak.email`, `kontak.telepon`).
3. **Tugas 4 — Axios & JWT**: Login dengan JWT disimpan di `localStorage.token`, dikirim otomatis via interceptor Axios (`Authorization: Bearer <token>` + `x-api-key`), proteksi rute `<WajibLogin>` pada `/profil`, dan CRUD lengkap (`hapus` khusus role `admin`).

## Cara Menjalankan

1. Jalankan backend Tugas 3 (`tugas1-restful-2428240117`) di `http://localhost:3000` dengan `CORS_ORIGIN=http://localhost:5173`.
2. Salin `.env.example` menjadi `.env` dan sesuaikan `VITE_API_KEY`.
3. Install & jalankan:
   ```bash
   npm install
   npm run dev
   ```
4. Buka `http://localhost:5173`.

## Akun Pengujian
- **Admin** (tambah, ubah, hapus): `admin` / `rahasia123`
- **User** (tambah, ubah — tanpa hapus): `budi` / `rahasia123`
