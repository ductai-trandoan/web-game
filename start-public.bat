@echo off
title Teamfight Craftic 3D - Public Web Host
cd /d "%~dp0"

if not exist "node_modules\three" goto INSTALL_DEPS
if exist "node_modules\esbuild" goto BUILD_CLIENT
if exist "client\node_modules\esbuild" goto BUILD_CLIENT

:INSTALL_DEPS
echo Dang cai dat thu vien can thiet cho ban 3D...
call npm install
if errorlevel 1 echo [Canh bao] npm install gap loi, thu chay build tiep...

:BUILD_CLIENT
echo Dang build giao dien 3D moi nhat...
node client\build.mjs
if errorlevel 1 echo [Canh bao] Build client that bai, se dung ban public\app.js hien co.

:START_SERVER
echo Dang khoi dong Server + Cloudflare Tunnel...
node scripts\start-public.js
echo.
echo Server da dung. Bam phim bat ky de dong cua so...
pause
