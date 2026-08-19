#!/usr/bin/env bash
echo "==================================================="
echo "  Addaptia Data - Entorno Virtual y Servidor Flask"
echo "==================================================="
echo ""

if [ ! -d "venv" ]; then
    echo "[1/4] Creando entorno virtual 'venv'..."
    python3 -m venv venv
else
    echo "[1/4] Entorno virtual 'venv' detectado."
fi

echo "[2/4] Activando entorno virtual..."
source venv/bin/activate

echo "[3/4] Instalando / verificando dependencias desde requirements.txt..."
pip install -r requirements.txt --quiet

echo "[4/4] Inicializando base de datos SQLite y usuarios predeterminados..."
python3 seed.py

echo ""
echo "==================================================="
echo " Servidor listo! Iniciando en http://127.0.0.1:5000/"
echo "==================================================="
python3 app.py
