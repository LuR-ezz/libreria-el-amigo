@echo off
echo =======================================================
echo     Iniciando Sistema: Libreria El Amigo
echo =======================================================
echo.
echo Este script instalara las dependencias necesarias
echo e iniciara el Backend y el Frontend automaticamente.
echo.

echo [1/4] Instalando dependencias del Backend (esto puede tardar un minuto)...
cd backend
call npm install
cd ..

echo.
echo [2/4] Instalando dependencias del Frontend (esto puede tardar un minuto)...
call npm install

echo.
echo [3/4] Iniciando Servidor Backend (Base de Datos Local)...
cd backend
start "Servidor Backend" cmd /k "echo Iniciando Backend... && npm run dev"
cd ..

echo.
echo [4/4] Iniciando Servidor Frontend...
start "Servidor Frontend" cmd /k "echo Iniciando Frontend... && npm run dev"

echo.
echo =======================================================
echo Todo listo. Se abrieron 2 ventanas negras nuevas.
echo El navegador deberia abrirse o puedes entrar a:
echo http://localhost:5173
echo =======================================================
pause
