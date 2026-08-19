@echo off
title Servidor Addaptia Data - Python MVC
echo ===================================================
echo   Addaptia Data - Entorno Virtual y Servidor Flask
echo ===================================================
echo.

if not exist venv (
    echo [1/4] Creando entorno virtual 'venv'...
    python -m venv venv
) else (
    echo [1/4] Entorno virtual 'venv' detectado.
)

echo [2/4] Activando entorno virtual...
call venv\Scripts\activate

echo [3/4] Instalando / verificando dependencias desde requirements.txt...
pip install -r requirements.txt --quiet

echo [4/4] Inicializando base de datos SQLite y usuarios predeterminados...
python seed.py

echo.
echo ===================================================
echo  Servidor listo! Iniciando en http://127.0.0.1:5000/
echo ===================================================
python app.py
pause
