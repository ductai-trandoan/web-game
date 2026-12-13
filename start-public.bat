@echo off
title Teamfight Craftic 3D - Public Web Host (Cloudflare Tunnel)
cd /d "%~dp0"
if not exist "node_modules\three" (
	echo Dang cai dat thu vien can thiet (npm install)...
	call npm install
)
echo Dang build ban 3D moi nhat...
node client\build.mjs
if errorlevel 1 (
	echo [Canh bao] Build client that bai, dung ban public/app.js hien co.
)
echo Dang khoi dong Server + Cloudflare Tunnel...
node scripts\start-public.js
pause
