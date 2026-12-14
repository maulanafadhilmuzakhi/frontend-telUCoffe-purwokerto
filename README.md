# frontend-telUCoffe-purwokerto

## Tentang proyek

Frontend aplikasi kasir dan pemantauan stok untuk **Tel-U Coffee Purwokerto** (Capstone Project Asah 2026, tim A26-CS023 / SYNAPSIX). Aplikasi ini membantu kasir mengetahui menu yang masih tersedia, mencatat transaksi dengan pemotongan stok otomatis, melihat antrean barista, memantau sisa bahan baku, dan menampilkan rekomendasi restock dari layanan AI.

Dibangun dengan React 19, Vite 8, dan Tailwind CSS v4. Frontend ini **terhubung langsung ke backend Express** (repository `backend-telUCoffe-purwokerto`) melalui REST API — tidak memakai data mock.

## Pengembang & kontribusi

Antarmuka/frontend dikembangkan oleh **tim Front-End SYNAPSIX** (Teriana Halawa). Maulana Fadhil Muzakhi hanya **menyempurnakan** hasil tersebut: menyambungkan frontend ke backend dan layanan AI, menambahkan alur login/registrasi dengan CSRF, menyesuaikan tampilan sesuai role, merapikan pengalaman pengguna, serta memperbaiki bug yang ditemukan saat integrasi.

Backend dikembangkan oleh tim Full-Stack SYNAPSIX dan tersedia di repository terpisah.

## Menjalankan

```bash
npm install
cp .env.example .env   # opsional: ganti VITE_API_URL jika backend tidak di localhost:5000
npm run dev            # http://localhost:5173
npm run build
npm run lint
```

Backend harus berjalan terlebih dahulu (`cd ../backend && npm run dev`) dengan `FRONTEND_ORIGIN=http://localhost:5173`.

## Alur autentikasi

1. Saat aplikasi dibuka, frontend memanggil `GET /api/auth/csrf` untuk mendapatkan token CSRF, lalu `GET /api/auth/me`.
2. Jika belum/login sudah berakhir, tampilkan form **Masuk** atau **Daftar Staf**. Pendaftaran hanya aktif jika backend menyetel `REGISTRATION_CODE`; form harus mengisi `inviteCode` yang sama.
3. Setelah login/register/logout, backend mengembalikan `csrfToken` baru (token diikat ke sesi) — frontend memperbarui header `x-csrf-token` otomatis.
4. Semua request memakai `credentials: 'include'` agar cookie sesi `HttpOnly` ikut terkirim.

## Hak akses

| Role | Fitur |
|---|---|
| `cashier` | Kasir, lihat stok |
| `barista` | Antrean pesanan, lihat stok |
| `manager` | Semua fitur, termasuk restock dan prediksi AI |

Tombol dan tab disembunyikan sesuai role; backend tetap memvalidasi role di setiap endpoint.

## Integrasi API

Base URL: `VITE_API_URL` (default `http://localhost:5000/api`).

| Fitur | Endpoint |
|---|---|
| Sesi & CSRF | `GET /auth/csrf`, `POST /auth/login`, `POST /auth/register`, `GET /auth/me`, `POST /auth/logout` |
| Data awal | `GET /ingredients`, `GET /menus` |
| Transaksi | `POST /transactions` (body: `items`, `paymentMethod`, opsional `notes`) |
| Stok | `POST /ingredients/:id/restock` (manager) |
| Antrean | `GET /orders`, `PATCH /orders/:id/status` (barista/manager) |
| Prediksi | `GET /forecast` (manager; backend meneruskan data ke layanan AI di `AI_FORECAST_URL`) |

Data di-refresh otomatis setiap 20 detik dan bisa di-refresh manual lewat tombol di header. Stok **tidak** dikurangi di frontend — backend melakukan auto-deduct di dalam transaksi database, lalu frontend memuat ulang data. Jika layanan forecasting belum dikonfigurasi, halaman prediksi menampilkan pesan yang jelas, bukan data palsu.

Semua error ditampilkan sebagai toast atau pesan inline; tidak ada state "real-time" yang dipalsukan.

## Deploy

Frontend bisa di-deploy gratis tanpa kartu kredit ke **Vercel Hobby** atau **Cloudflare Pages**. Build command `npm run build`, output directory `dist`, dan environment variable `VITE_API_URL` harus menunjuk ke backend yang sudah live. Langkah lengkap ada di [`DEPLOYMENT.md`](./DEPLOYMENT.md). Panduan penggunaan staf ada di [`PANDUAN_PENGGUNAAN.md`](./PANDUAN_PENGGUNAAN.md).
