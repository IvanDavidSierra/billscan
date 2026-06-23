from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
from app.extensions import db
from app.models import User

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Registra un nuevo usuario.
    """
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return jsonify({"error": "Email y contraseña son requeridos"}), 400

        if User.query.filter_by(email=email).first():
            return jsonify({"error": "El usuario ya existe"}), 400

        new_user = User(
            email=email,
            password_hash=generate_password_hash(password)
        )
        db.session.add(new_user)
        db.session.commit()

        return jsonify({"message": "Usuario creado exitosamente", "user": new_user.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Inicia sesión y devuelve un JWT.
    """
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')

        user = User.query.filter_by(email=email).first()

        if not user or not user.password_hash or not check_password_hash(user.password_hash, password):
            return jsonify({"error": "Credenciales inválidas"}), 401

        access_token = create_access_token(identity=user.id)
        return jsonify({"access_token": access_token, "user": user.to_dict()}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@auth_bp.route('/oauth/callback', methods=['POST'])
def oauth_callback():
    """
    Endpoint simulado para callback de OAuth (Google/Microsoft).
    """
    try:
        data = request.get_json()
        provider_token = data.get('token')
        email = data.get('email') # En un entorno real se extrae validando el token

        if not email:
            return jsonify({"error": "Email es requerido para OAuth"}), 400

        user = User.query.filter_by(email=email).first()

        if not user:
            # Registrar si no existe
            user = User(email=email, oauth_token=provider_token)
            db.session.add(user)
            db.session.commit()
        else:
            # Actualizar token
            user.oauth_token = provider_token
            db.session.commit()

        access_token = create_access_token(identity=user.id)
        return jsonify({"access_token": access_token, "user": user.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
