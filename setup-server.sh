#!/usr/bin/env bash
set -e

echo "========================================================"
echo "   SUBANG JOB SPACE - SERVER SETUP & START SCRIPT"
echo "========================================================"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

# 1. Cek Node.js & npm
if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js belum terinstall. Install Node.js 18+ terlebih dahulu."
  exit 1
fi

echo "[1/5] Menginstall dependencies backend..."
cd "$BACKEND_DIR"
npm install --omit=dev

echo "[2/5] Menginstall dependencies frontend & build produksi..."
cd "$FRONTEND_DIR"
npm install
npm run build

echo "[3/5] Menyalin hasil build frontend ke backend/public..."
rm -rf "$BACKEND_DIR/public"
mkdir -p "$BACKEND_DIR/public"
cp -r "$FRONTEND_DIR/dist/"* "$BACKEND_DIR/public/"

echo "[4/5] Menyiapkan konfigurasi environment (backend/.env)..."
cd "$BACKEND_DIR"
if [ ! -f ".env" ]; then
  cp .env.example .env
  # Generate random JWT_SECRET jika masih default
  if command -v openssl >/dev/null 2>&1; then
    RAND_SECRET=$(openssl rand -hex 32)
    sed -i "s|JWT_SECRET=.*|JWT_SECRET=$RAND_SECRET|" .env
  fi
  echo "  -> File backend/.env dibuat dari .env.example (default: SQLite)."
  echo "  -> Edit backend/.env jika ingin menggunakan MySQL atau SMTP."
else
  echo "  -> File backend/.env sudah ada, dilewati."
fi

# 5. Seed database jika SQLite belum ada dan DB_DIALECT=sqlite
if grep -q "^DB_DIALECT=sqlite" .env && [ ! -f "$BACKEND_DIR/data/subangjobspace.sqlite" ]; then
  echo "[5/5] Mengisi data awal database (seed)..."
  npm run seed
else
  echo "[5/5] Database sudah tersedia atau menggunakan MySQL (jalankan 'cd backend && npm run seed' manual jika perlu)."
fi

echo ""
echo "========================================================"
echo "   SETUP SELESAI!"
echo "========================================================"
if command -v pm2 >/dev/null 2>&1; then
  echo "Menjalankan server menggunakan PM2..."
  pm2 delete subangjobspace 2>/dev/null || true
  pm2 start "$BACKEND_DIR/server.js" --name subangjobspace
  pm2 save
  echo "Aplikasi berjalan di port 5000 (cek: pm2 status / pm2 logs subangjobspace)"
else
  echo "PM2 tidak ditemukan. Menjalankan langsung dengan Node.js di port 5000..."
  echo "(Disarankan install PM2: npm install -g pm2)"
  cd "$BACKEND_DIR"
  npm start
fi
