from flask import Blueprint, render_template, session, redirect, url_for, jsonify
from models.login_log import LoginLog

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/')
def login_view():
    """Vista de Login (index.html). Redirige al dashboard si ya hay sesión activa."""
    if 'user_id' in session:
        return redirect(url_for('dashboard.dashboard_view'))
    return render_template('index.html')


@dashboard_bp.route('/dashboard')
def dashboard_view():
    """Vista del Dashboard Comparativo de Imagen Pública (dashboard_comparativa.html). Protegido por sesión."""
    if 'user_id' not in session:
        return redirect(url_for('dashboard.login_view'))
    
    return render_template('dashboard_comparativa.html', username=session.get('username'))


@dashboard_bp.route('/api/login-logs')
def get_login_logs():
    """Endpoint API para obtener el registro de auditoría de inicios de sesión desde SQLite."""
    if 'user_id' not in session:
        return jsonify({'error': 'No autorizado'}), 401
    
    logs = LoginLog.query.order_by(LoginLog.timestamp.desc()).limit(20).all()
    return jsonify([log.to_dict() for log in logs])
