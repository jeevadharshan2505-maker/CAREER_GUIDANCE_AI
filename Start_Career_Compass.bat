@echo off
title Career Compass AI Server
echo ==================================================
echo   Starting Career Compass AI Server...
echo   Please keep this black window open while using the app!
echo ==================================================
echo.

cd /d "c:\Users\JEEVADHARSHAN.T\.gemini\antigravity-ide\brain\302bba01-125f-4ca0-aec6-87652aa4ea9f\browser\. AI Career Guidance Platform"

start "" "http://localhost:5173"
call npm run dev

pause
