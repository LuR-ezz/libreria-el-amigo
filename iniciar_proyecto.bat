@echo off
echo ========================================================
echo Iniciando Proyecto: Libreria El Amigo (Version Local)
echo ========================================================

echo Instalando dependencias del Backend...
cd backend
call npm install

echo Instalando dependencias del Frontend...
cd ..
call npm install

echo Configurando Base de Datos Local...
cd backend
call npx prisma generate
cd ..

echo ========================================================
echo Iniciando Servidores...
echo ========================================================
start cmd /k "cd backend && npm run dev"
start cmd /k "npm run dev"

echo El proyecto se esta ejecutando.
echo Abre tu navegador en: http://localhost:5173
pause
