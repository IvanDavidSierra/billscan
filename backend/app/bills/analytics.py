import pandas as pd
from sklearn.ensemble import IsolationForest

def detect_anomalies(bills_data):
    """
    Usa Isolation Forest para detectar montos atípicos en las facturas.
    bills_data: list of dicts [{"id": 1, "nombre_servicio": "Enel", "monto": 150000.0, ...}]
    """
    if not bills_data or len(bills_data) < 5:
        # No hay suficientes datos para entrenar el modelo
        return []

    # Convertir a DataFrame
    df = pd.DataFrame(bills_data)
    
    # Necesitamos al menos el monto
    if 'monto' not in df.columns:
        return []

    # Preparar datos (solo usamos el monto para el modelo en este prototipo)
    X = df[['monto']].values
    
    # Inicializar y entrenar Isolation Forest
    # contamination = 0.1 significa que asumimos que un ~10% son anomalías
    clf = IsolationForest(contamination=0.1, random_state=42)
    
    # Ajustar el modelo y predecir
    # 1 representa inliers (normal), -1 representa outliers (anomalías)
    df['anomaly'] = clf.fit_predict(X)
    
    # Filtrar solo las anomalías
    anomalies_df = df[df['anomaly'] == -1]
    
    # Formatear la respuesta
    anomalies_list = []
    for _, row in anomalies_df.iterrows():
        anomalies_list.append({
            "bill_id": row['id'],
            "nombre_servicio": row['nombre_servicio'],
            "monto_anomalo": row['monto'],
            "mensaje": f"El monto de {row['monto']} para {row['nombre_servicio']} es inusualmente alto."
        })
        
    return anomalies_list
