@echo off
title Dota 2 In-Game Overlay Launcher
echo ========================================================
echo   Launching Dota 2 In-Game GPM Overlay
echo ========================================================
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0launch_overlay_on_top.ps1"
echo.
echo Overlay window launched successfully!
ping 127.0.0.1 -n 3 > nul
