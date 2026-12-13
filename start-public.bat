@echo off
title Teamfight Craftic - Public Web Host (Cloudflare Tunnel)
cd /d "%~dp0"
echo Dang khoi dong Server + Cloudflare Tunnel...
node scripts\start-public.js
pause
