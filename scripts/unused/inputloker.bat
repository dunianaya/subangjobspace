@echo off
title Subang Job Space - Input Lowongan Kerja dari Sumber Web
color 0E

echo ======================================================================
echo           SUBANG JOB SPACE - INPUT DATA LOWONGAN KERJA
echo ======================================================================
echo.
echo Sumber Referensi Lowongan Terverifikasi:
echo   [1] PT TKG Taekwang Indonesia (https://tkg.jobseeker.software/)
echo   [2] Portal Loker Subang (https://lokersubang.com/)
echo   [3] Instagram @lokersubang (https://www.instagram.com/lokersubang/)
echo   [4] Facebook Website Loker Subang (https://www.facebook.com/websitelokersubang/)
echo.
echo Menghubungkan ke database Subang Job Space...
echo.

cd /d "%~dp0..\..\backend"

node scripts/importLoker.js

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ======================================================================
    echo   [BERHASIL] Seluruh data loker berhasil diinput ke database!
    echo   Buka aplikasi untuk melihat lowongan dengan link langsung melamar.
    echo ======================================================================
) else (
    echo.
    echo ======================================================================
    echo   [GAGAL] Terjadi kesalahan saat input data ke database.
    echo   Pastikan Node.js dan database lokal/MySQL telah siap.
    echo ======================================================================
)

echo.
pause
