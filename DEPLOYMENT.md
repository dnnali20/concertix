# 🚀 Concertix — Production Deployment & Launch Guide

Panduan teknis langkah-demi-langkah untuk mendeploy platform **Concertix** ke infrastruktur Cloud Production (Vercel / Netlify / Railway / Render / VPS).

---

## 📋 Table of Contents
1. [Arsitektur Deployment Target](#1-arsitektur-deployment-target)
2. [Prerequisites](#2-prerequisites)
3. [Environment Variables Master List](#3-environment-variables-master-list)
4. [Backend Deployment (Railway / Render / VPS)](#4-backend-deployment)
5. [Frontend Deployment (Vercel / Netlify)](#5-frontend-deployment)
6. [SPA Routing & Rewrite Rules](#6-spa-routing--rewrite-rules)
7. [File Upload & Asset Persistence](#7-file-upload--asset-persistence)
8. [CORS & Domain Configuration](#8-cors--domain-configuration)
9. [Post-Deployment Smoke Test Checklist](#9-post-deployment-smoke-test-checklist)
10. [Rollback & Maintenance Basics](#10-rollback--maintenance-basics)

---

## 1. Arsitektur Deployment Target

Platform Concertix dirancang dengan arsitektur decoupled modern:
* **Frontend SPA**: React 19 + Vite di-host pada CDN/Static Edge Hosting (**Vercel** atau **Netlify**).
* **Backend REST API**: Node.js & Express di-host pada Container / PaaS (**Railway**, **Render**, atau **VPS Linux**).
* **Database & Auth**: PostgreSQL / **Supabase Cloud** terenkripsi.

---

## 2. Prerequisites

Sebelum memulai deployment, siapkan:
1. Repositori Git (GitHub / GitLab) yang berisi project Concertix.
2. Akun **Supabase** (Database URL, Anon Public Key).
3. Akun **Railway / Render** (untuk Backend API).
4. Akun **Vercel / Netlify** (untuk Frontend Static SPA).

---

## 3. Environment Variables Master List

### A. Backend Variables (`backend/.env`)
| Variable | Contoh / Placeholder | Deskripsi |
|---|---|---|
| `PORT` | `5000` | Port listen server backend (disediakan otomatis oleh PaaS) |
| `NODE_ENV` | `production` | Mengaktifkan error handler aman & optimasi |
| `SUPABASE_URL` | `https://YOUR-PROJECT.supabase.co` | URL endpoint database Supabase |
| `SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Supabase Anon Public Key |
| `JWT_SECRET` | `YOUR-STRONG-JWT-SECRET-KEY` | Secret token enkripsi sesi login |
| `CORS_ORIGIN` | `https://YOUR-FRONTEND-DOMAIN.vercel.app` | Domain frontend yang diizinkan (pisahkan koma jika banyak) |

### B. Frontend Variables (`frontend/.env`)
| Variable | Contoh / Placeholder | Deskripsi |
|---|---|---|
| `VITE_API_URL` | `https://YOUR-BACKEND-DOMAIN.railway.app/api` | Base URL endpoint API backend produksi |

---

## 4. Backend Deployment (e.g. Railway / Render)

1. Buat project baru dari repositori GitHub di Railway/Render.
2. Atur **Root Directory**: `backend`.
3. Atur **Build Command**: `npm install`.
4. Atur **Start Command**: `node server.js` (atau `npm start`).
5. Masukkan seluruh **Environment Variables** Backend pada tab *Variables*.
6. Deploy service dan catat domain publik yang diberikan oleh platform (contoh: `https://YOUR-BACKEND-DOMAIN.railway.app`).
7. Uji endpoint health check:
   ```bash
   curl -i https://YOUR-BACKEND-DOMAIN.railway.app/
   # Response HTTP 200:
   # {"success":true,"message":"🎵 Welcome to Concertix API","version":"1.0.0","status":"healthy"}
   ```

---

## 5. Frontend Deployment (e.g. Vercel / Netlify)

### Pilihan A: Vercel
1. Hubungkan repositori GitHub ke Vercel.
2. Atur **Root Directory**: `frontend`.
3. Framework Preset: **Vite**.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Tambahkan **Environment Variable**:
   - `VITE_API_URL` = `https://YOUR-BACKEND-DOMAIN.railway.app/api`
7. Konfigurasi rewrite SPA telah disediakan di file `frontend/vercel.json`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
8. Klik **Deploy** dan catat domain produksi (contoh: `https://YOUR-FRONTEND-DOMAIN.vercel.app`).

### Pilihan B: Netlify
1. Tambahkan project baru dari GitHub di Netlify.
2. Base directory: `frontend`.
3. Build command: `npm run build`.
4. Publish directory: `frontend/dist`.
5. Tambahkan `VITE_API_URL` pada Environment Variables.
6. File SPA redirect telah otomatis disediakan di `frontend/public/_redirects` (`/* /index.html 200`).

---

## 6. SPA Routing & Rewrite Rules

Aplikasi Vite React menggunakan browser router (*client-side routing*). Agar rute seperti `/concert/:id`, `/orders`, `/orders/:id`, `/admin`, `/login`, dan `/register` tidak menghasilkan error `404 Not Found` saat user melakukan refresh langsung:
* **Vercel**: Menggunakan `frontend/vercel.json` (`rewrites`).
* **Netlify**: Menggunakan `frontend/public/_redirects` (`/* /index.html 200`).
* **Nginx (VPS)**:
  ```nginx
  location / {
      try_files $uri $uri/ /index.html;
  }
  ```

---

## 7. File Upload & Asset Persistence

1. **Poster Konser & Profil Artis**:
   - Mendukung URL gambar publik (Unsplash, Supabase Storage, CDN eksternal).
   - Dilengkapi fallback [ImageWithFallback.jsx](file:///c:/Users/user/OneDrive/%E6%96%87%E4%BB%B6/concertix/frontend/src/components/ImageWithFallback.jsx) yang aman terhadap URL yang tidak valid/pecah.
2. **Bukti Transfer Pembayaran (Payment Proof)**:
   - User mengunggah/mengirimkan URL foto resi pembayaran yang tersimpan langsung pada tabel database `payments`.
   - *Rekomendasi Skalabilitas Cloud*: Untuk hosting dengan disk ephemeral (seperti Heroku/Render free tier), gunakan **Supabase Storage Bucket** (`public/receipts`) atau Cloudinary untuk menyimpan file unggahan secara persisten.

---

## 8. CORS & Domain Configuration

Setelah frontend live pada domain produksinya:
1. Buka dashboard Backend (Railway/Render).
2. Perbarui variabel `CORS_ORIGIN`:
   ```env
   CORS_ORIGIN=https://YOUR-FRONTEND-DOMAIN.vercel.app
   ```
3. Restart backend service agar konfigurasi CORS terbaru aktif.

---

## 9. Post-Deployment Smoke Test Checklist

Lakukan pengujian cepat pada domain produksi aktif:

- [ ] **Beranda (`/`)**: Katalog konser, featured banner, kategori filter, dan search bar berfungsi.
- [ ] **Detail Konser (`/concert/:id`)**: Poster termuat, real-time countdown aktif, kuota tiket akurat, selector kuantitas responsif.
- [ ] **Autentikasi (`/register` & `/login`)**: Registrasi akun baru, login sukses, token tersimpan di sessionStorage, navbar menampilkan nama user.
- [ ] **Alur Pesanan Tiket (`/orders/:id`)**: Pembuatan pesanan sukses, nomor rekening BCA dapat disalin dengan 1-klik, form kirim resi berfungsi.
- [ ] **Panel Admin (`/admin`)**: Login akun admin, akses modul verifikasi pembayaran, approve pesanan, dan konfirmasi aktifnya e-ticket pass ber-QR barcode di sisi user.
- [ ] **Refresh & Deep-Linking**: Refresh halaman `/orders` dan `/admin` tidak menghasilkan 404.

---

## 10. Rollback & Maintenance Basics

* **Instant Rollback di Vercel/Netlify**: Pada dashboard *Deployments*, pilih commit versi stabil sebelumnya dan klik *Rollback to this deployment*.
* **Backend Rollback di Railway/Render**: Buka tab *Deployments*, pilih deployment hash sebelumnya dan klik *Redeploy*.
* **Database Backup**: Supabase menyediakan automated point-in-time recovery & SQL snapshot backup pada dashboard *Database Settings*.
