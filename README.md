# 🎵 Concertix — Modern Concert Ticketing Platform

Concertix adalah platform ticketing konser musik modern, cepat, dan berestetika **Dark Modern Premium**. Aplikasi ini menyediakan alur pemesanan tiket end-to-end yang aman, mulai dari eksplorasi katalog konser, live real-time event countdown, reservasi kuota tiket, invoice breakdown, transfer rekening resmi bank dengan 1-klik salin, e-ticket pass ber-QR barcode tajam, hingga panel kontrol administrasi (*Admin Management Dashboard*).

---

## 🚀 Key Features

* **Visual Design System**: Dark Modern Premium (`#0B0A10` canvas, `#17151F` cards, subtle borders, ambient violet/fuchsia glow).
* **Live Event Countdown**: Penghitungan mundur real-time (*Hari, Jam, Menit, Detik*) dengan memory cleanup interval otomatis.
* **Real-time Ticket Stock & Availability**: Kuota tiket dinamis dengan deteksi *Almost Sold Out* dan status event dibatalkan/selesai.
* **Transaction Security & Anti-Duplicate Submit**: Backend sebagai *single source of truth* untuk validasi tagihan, proteksi klik ganda, dan penanganan error `409 Conflict` & `401 Session Expiry`.
* **Digital Boarding Pass**: Tiket konser digital lengkap dengan kode invoice, nama pembeli, tier tiket, tanggal, venue, dan QR barcode gate scan.
* **Executive Admin Suite**: Dashboard 4 metrik (*Revenue, Konser, Tiket, Pending Payments*), tabel transaksi terbaru, spotlight konser, dan 6 modul CRUD terlindungi RBAC.
* **Fully Responsive & Accessible**: Diuji pada resolusi 320px, 375px, 430px, 768px, 1024px, dan 1440px+ dengan dukungan penutupan modal via tombol `ESC`.

---

## 📁 Project Structure

```
concertix/
├── backend/                  # Node.js & Express REST API Server
│   ├── config/               # Database & Supabase client config
│   ├── controllers/          # Business logic handlers
│   ├── middleware/           # Authentication & role verification
│   ├── routes/               # API route definitions
│   ├── .env.example          # Environment variables template
│   ├── package.json
│   └── server.js             # Express server entry point
├── frontend/                 # React 19 + Vite Frontend SPA
│   ├── public/               # Static assets & favicon
│   ├── src/
│   │   ├── components/       # Reusable UI & Admin components
│   │   ├── context/          # Toast & global context
│   │   ├── pages/            # Public, Order & Admin CRUD pages
│   │   ├── services/         # Axios API client with interceptors
│   │   ├── utils/            # Formatters (Currency, Date, Time)
│   │   ├── App.jsx           # Routing & route guards
│   │   ├── index.css         # Tailwind & Dark Design Tokens
│   │   └── main.jsx          # Vite React entry point
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── .env.example              # Root environment template
├── .gitignore
├── DEPLOYMENT.md             # Production deployment guide
└── README.md
```

---

## 🛠️ Installation & Setup

### 1. Prerequisites
* **Node.js**: v18.x or later
* **npm**: v9.x or later

### 2. Backend Setup
```bash
cd backend
npm install

# Copy environment template & configure your variables
cp .env.example .env
```

Isi variabel `.env` backend:
```env
PORT=5000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
JWT_SECRET=your-secure-jwt-secret
CORS_ORIGIN=http://localhost:5173
```

Jalankan backend server:
```bash
npm run dev
# Server running at http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Copy environment template
cp .env.example .env
```

Isi variabel `.env` frontend:
```env
VITE_API_URL=http://localhost:5000/api
```

Jalankan frontend dev server:
```bash
npm run dev
# App running at http://localhost:5173
```

---

## 🚀 Production Build

Untuk memvalidasi dan mem-build bundle produksi frontend:
```bash
cd frontend
npm run lint    # ESLint verification (0 errors, 0 warnings)
npm run build   # Production bundle in frontend/dist/
```

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/concerts` | Ambil katalog konser | Public |
| `GET` | `/api/concerts/:id` | Detail konser & tier tiket | Public |
| `GET` | `/api/categories` | Ambil kategori genre musik | Public |
| `GET` | `/api/venues` | Ambil direktori venue/stadion | Public |
| `POST` | `/api/auth/register` | Pendaftaran akun baru | Public |
| `POST` | `/api/auth/login` | Masuk akun & penerbitan token | Public |
| `POST` | `/api/orders` | Buat pesanan tiket konser | Authenticated |
| `GET` | `/api/orders` | Ambil riwayat pesanan tiket | Authenticated |
| `GET` | `/api/orders/:id` | Rincian invoice pesanan | Authenticated |
| `POST` | `/api/payments` | Kirim bukti transfer resi | Authenticated |
| `GET` | `/api/payments/admin` | Ambil seluruh transaksi pembayaran | Admin Only |
| `PUT` | `/api/payments/admin/:id/status` | Verifikasi/approve pembayaran | Admin Only |

---

## 🔐 Authentication & Roles

* **Guest**: Dapat melihat katalog konser, detail acara, dan direktori venue.
* **User**: Dapat melakukan reservasi tiket, melihat riwayat pesanan, mengunggah bukti bayar, dan mengakses e-ticket digital pass.
* **Admin**: Memiliki akses eksklusif ke seluruh modul `/admin/*` untuk mengelola data master konser, artis, kategori, venue, kuota tiket, dan persetujuan verifikasi pembayaran.

---

## 📄 License
Project dikembangkan untuk platform **Concertix**. Hak Cipta dilindungi.
