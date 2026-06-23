from app import create_app

app = create_app()

if __name__ == '__main__':
    # Ejecutamos la aplicación en el puerto 5000 accesible desde cualquier IP (para Docker)
    app.run(host='0.0.0.0', port=5000, debug=True)
