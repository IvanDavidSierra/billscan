FROM python:3.11-slim

WORKDIR /app

# Instalar dependencias del sistema necesarias para compilar psycopg2 y dependencias de Machine Learning
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copiar requirements primero para aprovechar la caché de Docker
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar el resto del código
COPY . .

# El comando por defecto será ejecutar la API
CMD ["python", "run.py"]
