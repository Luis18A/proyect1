from datetime import datetime
from database import db

class LoginLog(db.Model):
    """Modelo ORM de Auditoría para registrar cada intento de inicio de sesión."""
    __tablename__ = 'login_logs'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    username_attempted = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), nullable=False) # 'SUCCESS' o 'FAILED'
    ip_address = db.Column(db.String(45), nullable=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'username_attempted': self.username_attempted,
            'status': self.status,
            'ip_address': self.ip_address,
            'timestamp': self.timestamp.strftime('%Y-%m-%d %H:%M:%S')
        }

    def __repr__(self):
        return f'<LoginLog {self.username_attempted} - {self.status} at {self.timestamp}>'
