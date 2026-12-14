# Deploy Frontend

Panduan deploy frontend Tel-U Coffee ke platform gratis yang **tidak memerlukan kartu kredit**.

## Opsi 1 — Vercel (rekomendasi)

1. Daftar/masuk di https://vercel.com dengan akun GitHub **`maulanafadhilmuzakhi`**.
2. **Add New… → Project** → import repo **`frontend-telUCoffe-purwokerto`**.
3. Vercel akan mendeteksi Vite. Pastikan:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Tambahkan Environment Variable:
   ```
   VITE_API_URL=https://<backend-anda>/api
   ```
   Contoh: `https://backend-telucoffe-purwokerto.onrender.com/api`, atau URL backend jika dipindah ke Vercel.
5. Klik **Deploy**. HTTPS aktif otomatis.

## Opsi 2 — Cloudflare Pages

1. https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**.
2. Pilih repo `frontend-telUCoffe-purwokerto`.
3. Build settings:
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Environment variable: `VITE_API_URL=https://<backend-anda>/api`.
5. Deploy.

## Penting: backend harus bisa diakses

Frontend hanya akan berfungsi penuh kalau `VITE_API_URL` menunjuk ke backend yang **sudah live**. Jika backend belum di-deploy:

- halaman masih tampil, tapi proses login/transaksi akan gagal;
- bisa pakai URL sementara dulu, lalu **Edit Environment Variables → Redeploy** setelah backend siap.

## Hubungan dengan backend

Backend harus mengizinkan origin frontend di `FRONTEND_ORIGIN`, misalnya:
```
http://localhost:5173,https://frontend-anda.vercel.app
```
Dan untuk cookie lintas domain: `NODE_ENV=production`, `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`.

Setelah frontend live, kirim URL-nya ke backend untuk memperbarui `FRONTEND_ORIGIN`.

## Catatan

- `node_modules`, `dist`, dan `.env` tidak ikut ter-commit (sudah ada di `.gitignore`).
- File `.env.example` hanya berisi contoh `VITE_API_URL`, bukan rahasia.
- Karena kendala kartu kredit di Render, backend juga bisa di-deploy ke **Vercel Hobby** (gratis, tanpa kartu) sebagai alternatif.
