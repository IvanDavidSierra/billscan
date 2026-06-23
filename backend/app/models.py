from datetime import datetime
from app.extensions import db

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=True) # Puede ser nulo si usa OAuth
    oauth_token = db.Column(db.String(500), nullable=True) # Cifrado en un entorno real
    plan_suscripcion = db.Column(db.String(50), default='Free')
    
    # Relación One-to-Many con Bill
    bills = db.relationship('Bill', backref='user', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "plan_suscripcion": self.plan_suscripcion
        }

class Bill(db.Model):
    __tablename__ = 'bills'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    nombre_servicio = db.Column(db.String(100), nullable=False)
    monto = db.Column(db.Float, nullable=False)
    fecha_emision = db.Column(db.DateTime, default=datetime.utcnow)
    estado = db.Column(db.String(50), default='activo') # activo, cancelado, etc.

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "nombre_servicio": self.nombre_servicio,
            "monto": self.monto,
            "fecha_emision": self.fecha_emision.isoformat(),
            "estado": self.estado
        }
