from flask import Flask
from config import Config
from database import init_db
from controllers.auth_controller import auth_bp
from controllers.dashboard_controller import dashboard_bp

def create_app():
    """Factory principal para la creación y configuración de la app Flask MVC."""
    app = Flask(__name__)
    app.config.from_object(Config)

    # Inicializar Base de Datos SQLAlchemy (SQLite)
    init_db(app)

    # Registrar Blueprints de Controladores
    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)

    return app

app = create_app()

if __name__ == '__main__':
    print("🚀 Servidor Flask iniciando en http://127.0.0.1:5000/")
    app.run(host='127.0.0.1', port=5000, debug=True)
