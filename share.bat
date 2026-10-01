@echo off
echo ========================================================
echo  Gather - Cloudflare Quick Share Link Generator
echo ========================================================
echo.
echo Starting Cloudflare Tunnel on port 3002...
echo (Ensure your Next.js app is running on port 3002)
echo.
cloudflared tunnel --url http://localhost:3002
pause
