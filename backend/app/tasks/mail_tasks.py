import time
import random
from datetime import datetime, timedelta
from celery import shared_task
from app.extensions import db
from app.models import Bill

@shared_task
def scan_emails_task(user_id):
    """
    Simula la lectura de correos en segundo plano y extracción de recibos.
    """
    try:
        # Simular retardo de escaneo
        time.sleep(5)
        
        # Servicios ficticios para simular
        servicios = [
            {"nombre": "Netflix", "base": 35000},
            {"nombre": "Spotify", "base": 14900},
            {"nombre": "Enel", "base": 120000},
            {"nombre": "Adobe CC", "base": 45000},
            {"nombre": "Amazon AWS", "base": 80000}
        ]

        nuevas_facturas = []
        for i in range(5):
            servicio = random.choice(servicios)
            # Simular montos con algo de ruido para el modelo de anomalías
            ruido = random.uniform(0.9, 1.1)
            # Ocasionalmente crear un monto anómalo (alto)
            if random.random() > 0.8:
                ruido = random.uniform(1.5, 3.0)
                
            monto_final = round(servicio["base"] * ruido, 2)
            
            # Fechas aleatorias en el último mes
            fecha = datetime.utcnow() - timedelta(days=random.randint(1, 30))
            
            bill = Bill(
                user_id=user_id,
                nombre_servicio=servicio["nombre"],
                monto=monto_final,
                fecha_emision=fecha
            )
            nuevas_facturas.append(bill)

        db.session.add_all(nuevas_facturas)
        db.session.commit()
        
        return f"Escaneo completado: {len(nuevas_facturas)} facturas procesadas para el usuario {user_id}"
    except Exception as e:
        db.session.rollback()
        return f"Error en el escaneo: {str(e)}"
