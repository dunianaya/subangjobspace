@echo off
title Subang Job Space - Push ke GitHub
color 0B
echo ========================================================
echo         SUBANG JOB SPACE - PUSH KE GITHUB
echo ========================================================
echo.

cd /d "%~dp0..\.."
git status -s
echo.
set /p MSG="Masukkan pesan commit (kosongkan untuk 'update project'): "
if "%MSG%"=="" set "MSG=update project"

git add .
git commit -m "%MSG%"
echo.
echo Mengirim ke GitHub (origin main)...
git push -u origin main

echo.
echo ========================================================
echo Selesai!
echo ========================================================
pause
