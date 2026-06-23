from flask import Flask
from flasgger import Swagger
from app.config import Config
from app.extensions import db, jwt, cors, init_celery

# Variable global de celery, se configurará en create_app
celery_app = None

def create_app(config_class=Config):
    """Application Factory."""
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Inicializar Extensiones
    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app)
    Swagger(app) # Swagger UI en /apidocs
    
    # Inicializar Celery
    global celery_app
    celery_app = init_celery(app)

    # Registrar Blueprints
    from app.auth.routes import auth_bp
    from app.bills.routes import bills_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(bills_bp, url_prefix='/api/bills')

    # Crear tablas (en dev)
    with app.app_context():
        db.create_all()

    @app.route('/health', methods=['GET'])
    def health_check():
        """Endpoint de salud del backend."""
        return {"status": "healthy"}, 200

    return app
