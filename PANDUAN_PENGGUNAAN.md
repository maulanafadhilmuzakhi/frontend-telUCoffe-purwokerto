# Panduan Penggunaan Aplikasi Tel-U Coffee POS

Panduan ini untuk staf Tel-U Coffee Purwokerto: mulai dari mendaftar, masuk, hingga memakai fitur kasir, antrean, stok, dan prediksi.

## 1. Sebelum mulai

- Buka aplikasi di browser (desktop atau ponsel): `http://localhost:5173`.
  - Jika backend sudah di-deploy, alamat frontend mengikuti URL deployment dan `VITE_API_URL` harus mengarah ke backend yang sama.
- Siapkan **kode undangan** dari administrator. Pendaftaran hanya bisa dilakukan jika kode ini diisi di backend (`REGISTRATION_CODE`).
- Untuk lingkungan lokal saat ini, kode undangan demo: `telu-dev-invite-2026`.

## 2. Mendaftar (Daftar Staf)

1. Di halaman awal, pilih tab **Daftar Staf**.
2. Isi **Nama lengkap** (minimal 2 karakter).
3. Isi **Email** yang aktif. Huruf kapital atau spasi di awal/akhir akan dibersihkan otomatis.
4. Isi **Password** minimal 8 karakter (maksimal 72 byte).
5. Isi **Kode undangan** yang diberikan administrator.
6. Klik **Daftar & Masuk**.

Jika berhasil, Anda langsung masuk sebagai **Cashier** dan melihat halaman Kasir. Jika gagal, pesan merah akan muncul, misalnya:

- `Pendaftaran ditutup...` → kode undangan belum diset administrator.
- `Kode undangan tidak valid.` → kode salah.
- `Email sudah terdaftar.` → gunakan email lain atau langsung **Masuk**.
- `Data request tidak valid.` → cek format email/password.

## 3. Masuk (Login)

1. Di halaman awal, pilih tab **Masuk**.
2. Masukkan **Email** dan **Password** yang dipakai saat mendaftar.
3. Klik **Masuk**.

Jika berhasil, nama dan role Anda tampil di kanan atas header. Jika gagal, akan muncul pesan `Email atau password salah.`

Sesi tersimpan di cookie HttpOnly selama **7 hari**. Selama masih aktif, membuka kembali aplikasi tidak perlu login ulang. Klik **Keluar** untuk mengakhiri sesi.

## 4. Hak akses tiap role

| Role | Halaman yang tersedia |
|---|---|
| Kasir (`cashier`) | Kasir, Data Stok |
| Barista (`barista`) | Antrean, Data Stok |
| Manajer (`manager`) | Kasir, Antrean, Data Stok, Prediksi AI (termasuk tombol restock) |

Role tidak bisa dipilih saat mendaftar — pendaftaran selalu membuat akun **cashier**. Untuk menjadi barista/manajer, administrator mengubah role di database.

## 5. Memakai halaman Kasir

1. Pilih menu yang tersedia. Status tiap menu:
   - **Tersedia • N cup** → bisa dipesan.
   - **Menipis • N cup** → stok hampir habis, tetap bisa dipesan sampai batas N.
   - **Habis** → menu terkunci, tidak bisa dipilih.
2. Klik kartu menu untuk menambah ke keranjang. Gunakan tombol `+` / `−` untuk mengubah jumlah.
3. Isi **Catatan pesanan** jika perlu, misalnya `Less Ice` atau `15gr Arabika` (opsional).
4. Pilih metode pembayaran: **QRIS** atau **Tunai**.
5. Klik **Proses Pesanan & Potong Stok**.

Saat berhasil muncul pesan hijau berisi nomor transaksi, keranjang kosong, dan stok bahan baku otomatis berkurang sesuai resep. Jika stok tidak cukup, muncul pesan peringatan dan pesanan tidak disimpan.

## 6. Memakai halaman Antrean (Barista)

1. Pesanan dari kasir muncul otomatis dengan status **Menunggu**.
2. Klik **Mulai Racik Minuman** → status berubah menjadi **Sedang Diracik**.
3. Klik **Tandai Pesanan Siap** → status menjadi **Selesai**.
4. Gunakan tombol **Muat Ulang** untuk menyegarkan antrean dari database.

Catatan dari kasir tampil di bawah item pesanan.

## 7. Memakai halaman Data Stok

- Ringkasan menampilkan jumlah bahan **Aman**, **Menipis**, dan **Habis**.
- Tabel menampilkan sisa stok, level, dan status tiap bahan.
- **Manajer**: kolom Aksi berisi input jumlah dan tombol **Restock**. Isi jumlah (tidak boleh melebihi batas maksimum stok), lalu klik **Restock**.
- Kasir dan barista hanya bisa melihat, tidak bisa restock.

Data di-refresh otomatis setiap 20 detik, atau lewat tombol **Muat Ulang** / ikon refresh di header.

## 8. Memakai halaman Prediksi AI (Manajer)

- Grafik menampilkan perbandingan pemakaian historis dan prediksi AI per bahan.
- Kartu **Rekomendasi Belanja Cerdas** menunjukkan bahan kritis/menipis dan saran jumlah restock.
- Buka **Ringkasan & Rekomendasi AI (Gemini)** untuk melihat analisis lengkap, menu terlaris, dan jam sibuk.

Jika muncul pesan `Layanan forecasting belum dikonfigurasi`, hubungkan dulu `AI_FORECAST_URL` di backend (atau klik **Coba Lagi** setelah service siap).

## 9. Mengatasi masalah umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Kode undangan tidak valid` | Kode salah | Minta kode baru ke administrator |
| `Pendaftaran ditutup` | `REGISTRATION_CODE` kosong | Minta administrator mengisi kode undangan |
| `Email atau password salah` | Salah input / akun nonaktif | Cek lagi atau hubungi administrator |
| `Sesi berakhir. Silakan masuk kembali.` | Cookie sesi habis (7 hari) | Masuk ulang |
| Halaman Kasir kosong / stok 0 | Backend belum jalan atau data belum ada | Pastikan backend berjalan dan database terisi |
| Prediksi tidak muncul | Service AI / `AI_FORECAST_URL` bermasalah | Cek koneksi, lalu klik **Coba Lagi** |

## 10. Akun demo lokal

Untuk mencoba tanpa mendaftar (sesuai data Seed lokal):

| Email | Password | Role |
|---|---|---|
| `staf.qa@example.com` | `rahasia123` | Kasir |
| `qa.barista@example.com` | `rahasia123` | Barista |
| `qa.manager@example.com` | `rahasia123` | Manajer |
