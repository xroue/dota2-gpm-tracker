@echo off
chcp 65001 > nul
title Dota 2 Real-Time Gross GPM Tracker (Naga Siren 2154 GPM)
echo ========================================================
echo   Запуск Dota 2 Gross GPM Tracker (Валовой GPM)
echo ========================================================
echo.
echo 1. Установка / Проверка GSI конфигурации в Dota 2...
node install_gsi.js
echo.
echo 2. Запуск сервера отслеживания на http://localhost:3000/ ...
start "" http://localhost:3000/
node server.js
pause
