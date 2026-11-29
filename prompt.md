# Referensi Konfigurasi & Perbaikan Subpath Apache (`subangjobspace`)

Dokumen ini mencatat perubahan yang dilakukan agar projek **`subangjobspace`** dapat berjalan di subpath **`http://160.19.19.246:2524/subangjobspace`** berdampingan dengan aplikasi lain di XAMPP Apache tanpa bentrok port maupun mengganggu aplikasi utama (`ISP`).

---

## 1. Ringkasan Perubahan pada Projek `subangjobspace`

### A. Port Khusus & Environment (`backend/.env`)
- Backend `ISP` sudah menggunakan port `5000`, sehingga `subangjobspace` dipindahkan ke **port `5001`**.
- Karena `sqlite3` belum memiliki prebuilt native binary untuk Node.js v24, konfigurasi database diarahkan ke **MySQL XAMPP** (`DB_DIALECT=mysql`, `DB_NAME=subangjobspace_db`).
- Isi `backend/.env`:
  ```env
  PORT=5001
  CLIENT_URL=http://localhost:5001
  DB_DIALECT=mysql
  DB_HOST=localhost
  DB_PORT=3306
  DB_NAME=subangjobspace_db
  DB_USER=root
  DB_PASS=
  ```
- Database `subangjobspace_db` dibuat di MySQL dan diisi via `npm run seed`.

### B. Perbaikan Redirect Trailing Slash (`backend/src/app.js`)
- **Masalah**: `app.get('/subangjobspace', ...)` di Express 4 (yang `strict routing`-nya `false`) ikut mencocokkan `/subangjobspace/` sehingga berpotensi menyebabkan loop redirect `301`.
- **Perbaikan**: Menggunakan middleware yang memeriksa `pathname` secara persis:
  ```js
  app.use('/subangjobspace', (req, res, next) => {
    const [pathname, search] = req.originalUrl.split('?');
    if (pathname === '/subangjobspace') {
      return res.redirect(301, `/subangjobspace/${search ? `?${search}` : ''}`);
    }
    next();
  });
  ```

### C. Proxy Apache (`C:\xampp\apache\conf\apps\subangjobspace.conf`)
- `httpd.conf` sudah memuat `IncludeOptional "C:/xampp/apache/conf/apps/*.conf"`.
- Dibuat file `subangjobspace.conf` yang mengarahkan `/subangjobspace` ke port `5001`:
  ```apache
  ProxyPass /subangjobspace http://127.0.0.1:5001/subangjobspace
  ProxyPassReverse /subangjobspace http://127.0.0.1:5001/subangjobspace
  ```

### D. Isolasi Proses & AutoStart (`scripts/start-server.bat` & VBS Startup)
- **Masalah sebelumnya**: `Stop-Process` memfilter `*server.js*` secara global (berisiko mematikan backend `ISP` dan projek lain).
- **Perbaikan**:
  - Mode `--bg` menjalankan full path: `node "%BACKEND_DIR%\server.js"`.
  - `Stop-Process` difilter khusus `*subangjobspace*server.js*`.
  - Default `APP_PORT` diset ke `5001`.
  - Dipasang `SubangJobSpace-AutoStart.vbs` di folder Startup Windows.

---

## 2. Daftar Port Terpakai di Server (Jangan Bentrok!)
| Projek | Path URL | Port | Database |
| :--- | :--- | :--- | :--- |
| `ISP` (Jangan diubah) | `/` | `3000` (Frontend), `5000` (Backend) | `isp_management` |
| `subangjobspace` | `/subangjobspace` | `5001` | `subangjobspace_db` (MySQL) |
| `mtv` | `/mtv` | `5002` | JSON (`channels.json`) |
| `rtkas` | `/rtkas` | `5003` | `rtkas_db` (MySQL) |
| **Projek Baru Berikutnya** | `/<nama-app>` | **`5004+`** | `<nama_app>_db` (MySQL) |

---

## 3. Template Prompt untuk Membuat Projek Baru di Subpath Apache

Gunakan prompt di bawah ini saat membuat projek baru agar langsung kompatibel dengan `http://160.19.19.246:2524/<nama-app>` tanpa mengutak-atik projek lain:

```text
Buatkan projek web fullstack (Node.js/Express + React Vite) di folder C:\xampp\htdocs\<nama-app> yang siap diakses di subpath Apache XAMPP: http://160.19.19.246:2524/<nama-app>.
Aturan wajib agar tidak bentrok dengan projek yang sudah ada (ISP di port 3000/5000, subangjobspace di 5001, mtv di 5002, rtkas di 5003):
1. Gunakan port backend unik (misal PORT=5004) di backend/.env, jangan gunakan port 5000.
2. Gunakan MySQL XAMPP (mysql2 + Sequelize/driver JS murni, hindari sqlite3 native binding di Node v24), buat database <nama_app>_db dan seeder otomatis.
3. Di frontend Vite:
   - Set `base: './'` di vite.config.js dan build ke `backend/public/`.
   - Di `services/api.js`, deteksi subpath: `window.location.pathname.startsWith('/<nama-app>') ? '/<nama-app>/api' : '/api'`.
   - Semua URL relatif ke backend (/api/..., /storage/..., /uploads/...) wajib diprefix `/<nama-app>` saat diakses melalui subpath.
   - Jika memakai Socket.IO: gunakan `path: window.location.pathname.startsWith('/<nama-app>') ? '/<nama-app>/socket.io' : '/socket.io'` di frontend, dan di backend izinkan `cors: { origin: true, credentials: true }`.
4. Di backend Express (`src/app.js`):
   - Mount API di `/api` dan `/<nama-app>/api`.
   - Untuk redirect trailing slash tanpa infinite loop di Express 4, gunakan:
     app.use('/<nama-app>', (req, res, next) => {
       const [pathname, search] = req.originalUrl.split('?');
       if (pathname === '/<nama-app>') return res.redirect(301, `/<nama-app>/${search ? `?${search}` : ''}`);
       next();
     });
   - Mount static `express.static(publicPath)` di `/<nama-app>` dan `/`.
5. Di `scripts/start-server.bat`:
   - Mode `--bg` jalankan `node "%BACKEND_DIR%\server.js"` (full path) dan saat restart hanya stop proses `*<nama-app>*server.js*` agar tidak mematikan server projek lain.
   - Generate `C:\xampp\apache\conf\apps\<nama-app>.conf` (tambahkan `ProxyPass /<nama-app>/socket.io http://127.0.0.1:<PORT>/socket.io upgrade=websocket` jika memakai Socket.IO, lalu `ProxyPass /<nama-app> http://127.0.0.1:<PORT>/<nama-app>` dan `ProxyPassReverse`).
   - Pasang VBS AutoStart di folder Startup Windows dan restart service `Apache2.4`. Jangan ubah file projek lain atau httpd-vhosts.conf.
```
