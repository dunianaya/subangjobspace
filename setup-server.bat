@echo off
title Subang Job Space - Server Setup & Start (Windows)
color 0A
setlocal enabledelayedexpansion

echo ========================================================
echo    SUBANG JOB SPACE - WINDOWS SERVER SETUP ^& START
echo ========================================================
echo.

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
set "BACKEND_DIR=%ROOT_DIR%\backend"
set "FRONTEND_DIR=%ROOT_DIR%\frontend"

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js belum terinstall. Silakan install Node.js 18+ terlebih dahulu.
    pause
    exit /b 1
)

echo [1/5] Menginstall dependencies backend...
cd /d "%BACKEND_DIR%"
call npm install --omit=dev
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Gagal install dependencies backend.
    pause
    exit /b 1
)

echo.
echo [2/5] Menginstall dependencies frontend ^& build produksi...
cd /d "%FRONTEND_DIR%"
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Gagal install dependencies frontend.
    pause
    exit /b 1
)
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Gagal build frontend.
    pause
    exit /b 1
)

echo.
echo [3/5] Menyalin hasil build frontend ke backend\public...
if exist "%BACKEND_DIR%\public" rmdir /s /q "%BACKEND_DIR%\public"
mkdir "%BACKEND_DIR%\public"
xcopy /E /I /Y "%FRONTEND_DIR%\dist\*" "%BACKEND_DIR%\public\" >nul

echo.
echo [4/5] Menyiapkan konfigurasi environment (backend\.env)...
cd /d "%BACKEND_DIR%"
if not exist ".env" (
    copy /Y ".env.example" ".env" >nul
    echo   -^> File backend\.env dibuat dari .env.example (default: SQLite).
) else (
    echo   -^> File backend\.env sudah ada, dilewati.
)

echo.
echo [5/5] Mengecek database awal (seed)...
findstr /B "DB_DIALECT=sqlite" ".env" >nul
if %ERRORLEVEL% EQU 0 (
    if not exist "%BACKEND_DIR%\data\subangjobspace.sqlite" (
        echo   -^> Mengisi data awal database SQLite...
        call npm run seed
    ) else (
        echo   -^> Database SQLite sudah ada, dilewati.
    )
) else (
    echo   -^> Mode MySQL terdeteksi. Jalankan "npm run seed" di folder backend jika database masih kosong.
)

echo.
echo ========================================================
echo    SETUP SELESAI! MENJALANKAN SERVER DI PORT 5000...
echo ========================================================
echo Akses aplikasi di: http://localhost:5000
echo.

where pm2 >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Menjalankan dengan PM2...
    call pm2 delete subangjobspace >nul 2>nul
    call pm2 start "%BACKEND_DIR%\server.js" --name subangjobspace
    call pm2 save
    echo Server berjalan di background via PM2. Cek status: pm2 status
    pause
) else (
    cd /d "%BACKEND_DIR%"
    call npm start
)
