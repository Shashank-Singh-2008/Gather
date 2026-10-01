@echo off
title Gather - Cloudflare Share Link Generator
echo ========================================================
echo  Gather - Cloudflare Quick Share Link Generator
echo ========================================================
echo.
echo Cleaning up any old/expired tunnel sessions...
taskkill /f /im cloudflared.exe >nul 2>&1

echo.
echo Checking Next.js server on port 3002...
echo Starting Cloudflare Tunnel...
echo NOTE: Accountless tunnels are valid for ~2 hours.
echo       If a session expires, simply re-run this script.
echo ========================================================
echo.

cloudflared tunnel --url http://localhost:3002
pause
