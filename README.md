# 🌟 Subang Job Space

Platform portal lowongan kerja dan jejaring sosial profesional modern yang dirancang khusus untuk memfasilitasi pencari kerja dan perusahaan di wilayah Kabupaten Subang dan sekitarnya (Kawasan Industri Kalijati, Cibogo Energetic Center, Smartpolitan, Pagaden, Dawuan, Ciater & Jalancagak).

Aplikasi ini mengadopsi arsitektur **Shared Hosting & cPanel Friendly** yang terinspirasi dari referensi teknologi `rtkas`, dengan otomatisasi build dan deployment via `deploy.bat` serta sinkronisasi skema database Sequelize (`sync alter`).

---

## 🎨 Tema Palet Warna

- **Teal (Warna Utama)**: `#0d9488` (Teal 600), `#0f766e` (Teal 700), `#115e59` (Teal 800) — Melambangkan profesionalisme, stabilitas, dan keterbukaan peluang karier.
- **Orange (Aksen / Sekunder)**: `#f97316` (Orange 500), `#ea580c` (Orange 600), `#ffedd5` (Orange 100) — Melambangkan energi, antusiasme, kreativitas, dan call-to-action dinamis.
- **Warna Pendukung**: Slate & Cool Gray untuk hierarki tipografi bersih, pure white card containers, dan soft border accents.

---

## 👥 Sistem Multi-Role User (RBAC)

1. **User (Pencari Kerja)**
   - Mendaftar dan melengkapi profil profesional serta kontak WhatsApp.
   - Mengatur status karier: **#OpenToWork (Mencari Kerja)** atau **Sudah Bekerja** dengan 1-klik tombol pengalih status.
   - Membuat postingan **#OpenToWork** di Beranda interaktif untuk *personal branding*.
   - Membuat dan mengunduh CV format PDF (**CV ATS Standar** & **Modern Teal-Orange**) langsung dari browser (*Client-side* via `@react-pdf/renderer`).
   - Menyimpan berkas CV ke profil untuk fitur **1-Click Apply**.
   - Melamar lowongan pekerjaan (baik melalui formulir internal popup maupun tautan ke website eksternal/portal karir perusahaan).
   - Memantau status seleksi secara berkala (*Menunggu, Ditinjau, Wawancara, Diterima, Ditolak*).

2. **Company (Perusahaan / Pabrik)**
   - Mendaftar dan mengelola profil perusahaan (Logo, Deskripsi, Sektor Usaha, Alamat Pabrik di Subang, Jumlah Karyawan, Website).
   - Mempublikasikan lowongan kerja baru (Job Post):
     - Memilih metode lamaran: **1-Click Apply (Platform)** ATAU **Tautan Hyperlink ke Website Eksternal / Google Form**.
     - Mengatur tampilan gaji: Nominal dapat ditampilkan ataupun disembunyikan (*Gaji Kompetitif / Sesuai Kesepakatan*).
   - Mengelola dan meninjau berkas lamaran & CV ATS pelamar yang masuk, mengubah status seleksi, dan menambahkan catatan internal HRD.

3. **Superadmin (Pengelola Platform)**
   - Akses penuh ke **Admin Dashboard** statistik (total user, perusahaan, loker aktif, lamaran, feed).
   - Memposting lowongan pekerjaan resmi (*Official Platform Job*) dengan prioritas pin teratas.
   - Mengelola pengguna: Membekukan (*Banned/Suspend*) atau mengaktifkan kembali akun user/perusahaan yang melanggar aturan.
   - Melakukan moderasi feed: Meninjau dan menghapus postingan di Beranda yang melanggar aturan.

---

## ✨ Fitur Utama

- **Header Minimalist & Bersih**: Desain navigasi yang rapi, ringkas, dan bebas sesak (Beranda, Lowongan, Cari Talenta, Buat CV, dan dropdown akun).
- **Metode Melamar Fleksibel (Popup & Hyperlink Luar)**: Perusahaan dapat mengaktifkan 1-Click Apply di dalam platform atau menyisipkan URL tautan ke portal eksternal (website karir perusahaan, form pendaftaran, dll).
- **Fitur Cari Talenta & Pengguna**: Fitur pencarian akun orang lain lengkap dengan filter `#OpenToWork`, domisili kecamatan Subang, keahlian, dan pratinjau profil publik beserta tombol kontak WhatsApp/Email.
- **Card Lowongan dengan Opsi Gaji & Tombol CV**: Menampilkan rentang gaji atau opsi "Gaji Kompetitif" (jika dirahasiakan), serta tombol langsung **"Buat CV"** agar pelamar bisa menyiapkan berkas sebelum melamar.
- **Status Karier Interaktif (#OpenToWork vs Sudah Bekerja)**: User dapat mengubah status kapan saja ketika sudah diterima kerja atau saat kembali mencari pekerjaan.
- **CV Generator (PDF Client-Side)**: Form interaktif pembuatan CV profesional tanpa membebani resource server hosting (`@react-pdf/renderer`).

---

## 🛠️ Tech Stack

- **Frontend**: React.js, Tailwind CSS, `@react-pdf/renderer` (generate PDF client-side), `lucide-react`, `axios`, Vite.
- **Backend**: Node.js, Express.js, Sequelize ORM (`sync alter`), `mysql2` (MySQL) & `sqlite3` (fallback dev offline).
- **Authentication**: JSON Web Tokens (JWT) & bcrypt.
- **Deployment**: `basic-ftp`, `deploy.bat` (Otomatis cek sintaks backend, build frontend, copy ke `public/`, dan upload FTP).

---

## 🔑 Akun Demo Siap Pakai

Tersedia tombol **"Demo"** di navigasi untuk langsung mencoba semua peran:

| Peran | Email | Kata Sandi | Keterangan |
| :--- | :--- | :--- | :--- |
| **Superadmin** | `admin@subangjobspace.com` | `password123` | Kontrol penuh, ban/suspend user, moderasi feed |
| **Perusahaan (PT Subang JobSpace)** | `subangjobspace@gmail.com` | `password123` | Pasang loker, tinjau pelamar, 1-Click apply |
| **Perusahaan (PT Dahana)** | `hr@dahana.id` | `password123` | Loker industri Cibogo (Hyperlink website eksternal & gaji dirahasiakan) |
| **Pencari Kerja** | `pencari.kerja@gmail.com` | `password123` | Budi Santoso (Status #OpenToWork, CV ATS, 1-Click Apply) |

---

## 🚀 Panduan Menjalankan & Skrip Otomatisasi

### ⚡ Menjalankan Otomatis dengan Batch Script (Windows)

- **`start.bat`**: Klik 2x file ini untuk langsung menjalankan Backend (port 5000) dan Frontend (port 5173) secara bersamaan dalam jendela terminal terpisah.
- **`inputloker.bat`**: Klik 2x file ini untuk menginput/memperbarui data lowongan kerja dari 4 website referensi resmi Subang (PT TKG Taekwang, LokerSubang.com, Instagram @lokersubang, Facebook Loker Subang) lengkap dengan tautan hyperlink langsung, rentang gaji UMK / Gaji Kompetitif, dan logo perusahaan.
- **`deploy.bat`**: Melakukan pengecekan sintaks backend, build frontend produksi, dan upload FTP ke cPanel hosting.

---

### 💻 Menjalankan Manual Lewat Terminal

```powershell
cd backend
node scripts/seed.js
```

### 2. Menjalankan Server Backend

```powershell
cd backend
npm.cmd start
# Backend berjalan di: http://localhost:5000
```

### 3. Menjalankan Frontend

Pada terminal baru:
```powershell
cd frontend
npm.cmd run dev
# Frontend berjalan di: http://localhost:5173
```
