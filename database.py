from flask_sqlalchemy import SQLAlchemy

# Instancia global de SQLAlchemy (ORM)
db = SQLAlchemy()

def init_db(app):
    """Inicializa la extensión SQLAlchemy en la app Flask y crea las tablas si no existen."""
    db.init_app(app)
    with app.app_context():
        db.create_all()
