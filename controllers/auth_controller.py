from flask import Blueprint, request, jsonify, session, redirect, url_for
from database import db
from models.user import User
from models.login_log import LoginLog

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    """Controlador de Inicio de Sesión: Valida credenciales contra SQLAlchemy y registra evento en SQLite."""
    data = request.get_json() or request.form
    identifier = (data.get('username') or data.get('email') or '').strip()
    password = (data.get('password') or '').strip()
    client_ip = request.remote_addr

    if not identifier or not password:
        return jsonify({'success': False, 'message': 'Por favor ingresa usuario/correo y contraseña.'}), 400

    # Buscar usuario por username o por email
    user = User.query.filter((User.username == identifier) | (User.email == identifier)).first()

    if user and user.check_password(password):
        # Inicio de sesión EXITOSO -> Registrar en SQLite
        log_entry = LoginLog(
            user_id=user.id,
            username_attempted=user.username,
            status='SUCCESS',
            ip_address=client_ip
        )
        db.session.add(log_entry)
        db.session.commit()

        # Guardar en sesión de Flask
        session['user_id'] = user.id
        session['username'] = user.username
        session['role'] = user.role

        return jsonify({
            'success': True,
            'message': f'¡Bienvenido {user.username}!',
            'redirect_url': url_for('dashboard.dashboard_view')
        })
    else:
        # Inicio de sesión FALLIDO -> Registrar en SQLite
        log_entry = LoginLog(
            user_id=user.id if user else None,
            username_attempted=identifier,
            status='FAILED',
            ip_address=client_ip
        )
        db.session.add(log_entry)
        db.session.commit()

        return jsonify({'success': False, 'message': 'Credenciales incorrectas. Verifique usuario y contraseña.'}), 401


@auth_bp.route('/logout', methods=['GET', 'POST'])
def logout():
    """Controlador de Cierre de Sesión."""
    session.clear()
    return redirect(url_for('dashboard.login_view'))
