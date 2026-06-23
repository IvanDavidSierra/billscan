from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import Bill
from app.tasks.mail_tasks import scan_emails_task
from app.bills.analytics import detect_anomalies

bills_bp = Blueprint('bills', __name__)

@bills_bp.route('/', methods=['GET'])
@jwt_required()
def get_bills():
    """
    Obtiene la lista de facturas del usuario autenticado.
    """
    try:
        user_id = get_jwt_identity()
        bills = Bill.query.filter_by(user_id=user_id).all()
        return jsonify([bill.to_dict() for bill in bills]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@bills_bp.route('/sync', methods=['POST'])
@jwt_required()
def sync_bills():
    """
    Dispara la tarea asíncrona para escanear correos.
    """
    try:
        user_id = get_jwt_identity()
        # Enviar tarea a Celery
        task = scan_emails_task.delay(user_id)
        return jsonify({
            "message": "Sincronización iniciada en segundo plano",
            "task_id": str(task.id)
        }), 202
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@bills_bp.route('/anomalies', methods=['GET'])
@jwt_required()
def get_anomalies():
    """
    Analiza las facturas del usuario y devuelve posibles anomalías usando Machine Learning.
    """
    try:
        user_id = get_jwt_identity()
        bills = Bill.query.filter_by(user_id=user_id).all()
        
        if not bills:
            return jsonify({"message": "No hay facturas para analizar", "anomalies": []}), 200
            
        bills_data = [bill.to_dict() for bill in bills]
        
        # Llamar a la función de analítica
        anomalies = detect_anomalies(bills_data)
        
        return jsonify({
            "message": "Análisis completado",
            "total_bills_analyzed": len(bills),
            "anomalies_found": len(anomalies),
            "anomalies": anomalies
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
