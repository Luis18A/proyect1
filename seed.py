"""
Seed Script: Inicializa la base de datos SQLite y crea los usuarios predeterminados:
- admin / admin
- user1 / user1
"""

from app import create_app
from database import db
from models.user import User

def seed_database():
    app = create_app()
    with app.app_context():
        # Crear todas las tablas si no existen
        db.create_all()

        # 1. Crear usuario admin si no existe
        admin_user = User.query.filter_by(username='admin').first()
        if not admin_user:
            admin_user = User(username='admin', email='admin@addaptia.com', role='admin')
            admin_user.set_password('admin')
            db.session.add(admin_user)
            print("[OK] Usuario 'admin' creado exitosamente (clave: admin)")

        # 2. Crear usuario user1 si no existe
        user1 = User.query.filter_by(username='user1').first()
        if not user1:
            user1 = User(username='user1', email='user1@addaptia.com', role='user')
            user1.set_password('user1')
            db.session.add(user1)
            print("[OK] Usuario 'user1' creado exitosamente (clave: user1)")

        db.session.commit()
        print("[OK] Base de datos SQLite inicializada y sembrada con exito.")

if __name__ == '__main__':
    seed_database()
