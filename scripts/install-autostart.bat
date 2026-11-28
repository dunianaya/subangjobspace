@echo off
title Subang Job Space - Pasang AutoStart Windows
color 0A

for %%I in ("%~dp0..") do set "ROOT_DIR=%%~fI"
set "STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "VBS_FILE=%STARTUP_DIR%\SubangJobSpace-AutoStart.vbs"

echo ========================================================
echo    PASANG AUTOSTART (STARTUP WINDOWS + VBS)
echo ========================================================
echo.
echo Folder Project : %ROOT_DIR%
echo Target Startup : %VBS_FILE%
echo.

(
echo Set WshShell = CreateObject^("WScript.Shell"^)
echo WshShell.CurrentDirectory = "%ROOT_DIR%"
echo ' 0 = Hide window, False = Do not wait for script to finish
echo WshShell.Run "cmd.exe /c ""%ROOT_DIR%\scripts\autostart.bat""", 0, False
) > "%VBS_FILE%"

if %ERRORLEVEL% EQU 0 (
    echo [OK] File AutoStart VBS berhasil dibuat di folder Startup Windows!
    echo      Server akan otomatis berjalan di background saat Windows menyala.
    echo.
    set /p RUN_NOW="Jalankan server di background sekarang juga? (y/n): "
    if /i "%RUN_NOW%"=="y" (
        wscript.exe "%VBS_FILE%"
        echo [OK] Server dijalankan di background! Cek http://localhost:5000
    )
) else (
    echo [ERROR] Gagal membuat file di folder Startup.
)

echo.
pause
