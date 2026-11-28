@echo off
cd /d "%~dp0..\backend"
node server.js >> "%~dp0..\backend\server.log" 2>&1
