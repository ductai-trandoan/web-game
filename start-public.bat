@echo off
title Teamfight Craftic 3D - Public Web Host
cd /d "%~dp0"

if exist "node_modules\three" goto BUILD_CLIENT
echo Dang cai dat thu vien can thiet...
call npm install
if errorlevel 1 echo [Canh bao] Khong the chay npm install, se dung ban build san.

:BUILD_CLIENT
if not exist "node_modules\esbuild" goto START_SERVER
echo Dang build ban 3D moi nhat...
node client\build.mjs
if errorlevel 1 echo [Canh bao] Build client that bai, se dung ban public\app.js hien co.

:START_SERVER
echo Dang khoi dong Server + Cloudflare Tunnel...
node scripts\start-public.js
echo.
echo Server da dung. Bam phim bat ky de dong cua so...
pause
