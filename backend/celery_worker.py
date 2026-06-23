from app import create_app
import app

# Inicializamos la app de Flask para que configure la variable global celery_app
flask_app = create_app()

# Exponemos celery_app para que el worker de Celery pueda importarla
celery_app = app.celery_app
