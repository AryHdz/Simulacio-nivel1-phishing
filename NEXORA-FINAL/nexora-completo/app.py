"""
Nexora — Servidor unificado
  /          → Página web corporativa de Nexora
  /soc       → Portal de login del laboratorio SOC
  /soc/panel → Panel del analista (requiere sesión)
  /api/*     → API REST del laboratorio
"""

from flask import (
    Flask, request, jsonify, session,
    send_from_directory, render_template, redirect, url_for
)
import hashlib
from datetime import datetime, timedelta
from functools import wraps

app = Flask(__name__)
app.secret_key = 'nexora-unified-2026'
app.permanent_session_lifetime = timedelta(hours=2)

# ─────────────────────────────────────────
#  BASE DE DATOS SIMULADA
# ─────────────────────────────────────────
def _hash(pw): return hashlib.sha256(pw.encode()).hexdigest()

USERS_DB = {
    "ana.garcia":  {"password_hash": _hash("Nexora2026!"),  "nombre": "Ana García",    "rol": "Analista SOC",       "departamento": "Seguridad",      "avatar": "AG"},
    "carlos.ruiz": {"password_hash": _hash("SecurePass#1"), "nombre": "Carlos Ruiz",   "rol": "Ingeniero Blue Team","departamento": "Ciberseguridad", "avatar": "CR"},
    "admin":       {"password_hash": _hash("Admin123!"),    "nombre": "Administrador", "rol": "SOC Manager",        "departamento": "Dirección",      "avatar": "AD"},
}

INBOX = [
    {
        "id": "msg-001",
        "de_nombre": "Soporte Bancario Nexora",
        "de_email": "soporte@nexora-seguro.net",
        "para": "finanzas@nexora.com",
        "asunto": "⚠️ ALERTA DE SEGURIDAD: Cuenta bloqueada por actividades sospechosas",
        "fecha": "2026-05-02 05:58",
        "cuerpo": "...",
        "url_sospechosa": "http://nexora-verificacion.xyz/secure/login",
        "es_phishing": True,
        "indicadores": [
            "Dominio del remitente no coincide: soporte@nexora-seguro.net (el real es nexora.com)",
            "URL sospechosa con dominio diferente: nexora-verificacion.xyz ≠ nexora.com",
            "Urgencia artificial: 'en las próximas 2 HORAS'",
            "Amenaza de consecuencias graves: 'bloqueada permanentemente'",
            "Solicita credenciales a través de un enlace externo",
            "Typosquatting: 'nexora-seguro.net' en lugar de 'nexora.com'",
            "Número de teléfono español (+34) incongruente con empresa mexicana",
        ]
    }
]

ANALYSIS_LOG = []

# ─────────────────────────────────────────
#  DECORADOR AUTH
# ─────────────────────────────────────────
def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user' not in session:
            return jsonify({'error': 'No autenticado'}), 401
        return f(*args, **kwargs)
    return decorated

# ─────────────────────────────────────────
#  RUTAS — SITIO WEB CORPORATIVO
# ─────────────────────────────────────────
@app.route('/')
def index():
    return render_template('index.html')

# ─────────────────────────────────────────
#  RUTAS — LABORATORIO SOC
# ─────────────────────────────────────────
@app.route('/soc')
def soc_login():
    if 'user' in session:
        return redirect(url_for('soc_panel'))
    return render_template('login.html')

@app.route('/soc/panel')
def soc_panel():
    if 'user' not in session:
        return redirect(url_for('soc_login'))
    return render_template('panel.html')

# ─────────────────────────────────────────
#  API — AUTENTICACIÓN
# ─────────────────────────────────────────
@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.get_json()
    username = data.get('username', '').strip().lower()
    password = data.get('password', '')

    if not username or not password:
        return jsonify({'success': False, 'mensaje': 'Usuario y contraseña requeridos'}), 400

    user = USERS_DB.get(username)
    if not user or user['password_hash'] != _hash(password):
        return jsonify({'success': False, 'mensaje': 'Credenciales incorrectas'}), 401

    session.permanent = True
    session['user'] = {
        'username': username,
        'nombre': user['nombre'],
        'rol': user['rol'],
        'departamento': user['departamento'],
        'avatar': user['avatar'],
        'login_time': datetime.now().isoformat()
    }
    return jsonify({'success': True, 'mensaje': f'Bienvenido, {user["nombre"]}',
                    'usuario': {k: user[k] for k in ('nombre','rol','departamento','avatar')}})

@app.route('/api/logout', methods=['POST'])
def api_logout():
    session.clear()
    return jsonify({'success': True})

@app.route('/api/session')
def api_session():
    if 'user' in session:
        return jsonify({'autenticado': True, 'usuario': session['user']})
    return jsonify({'autenticado': False})

# ─────────────────────────────────────────
#  API — BANDEJA Y ANÁLISIS
# ─────────────────────────────────────────
@app.route('/api/inbox')
@login_required
def api_inbox():
    safe = [{k: m[k] for k in ('id','de_nombre','de_email','para','asunto','fecha','url_sospechosa')}
            for m in INBOX]
    return jsonify({'mensajes': safe})

@app.route('/api/analizar', methods=['POST'])
@login_required
def api_analizar():
    data = request.get_json()
    msg = next((m for m in INBOX if m['id'] == data.get('mensaje_id')), None)
    if not msg:
        return jsonify({'error': 'Mensaje no encontrado'}), 404

    correcto = (data.get('es_phishing') == msg['es_phishing'])
    marcados = data.get('indicadores_marcados', [])
    aciertos = [i for i in marcados if i in msg['indicadores']]
    score = min(50 * correcto + len(aciertos) * 7, 100)

    ANALYSIS_LOG.append({
        'analista': session['user']['nombre'],
        'mensaje_id': msg['id'],
        'timestamp': datetime.now().isoformat(),
        'correcto': correcto,
        'score': score
    })

    return jsonify({
        'correcto': correcto,
        'score': score,
        'es_phishing_real': msg['es_phishing'],
        'indicadores_reales': msg['indicadores'],
        'indicadores_correctos': aciertos,
        'mensaje': '✅ ¡Análisis correcto!' if correcto else '❌ Clasificación incorrecta.',
        'explicacion': (
            'Este es un correo de PHISHING. El atacante suplanta a Nexora usando un dominio falso '
            '(nexora-seguro.net) y crea urgencia artificial para que la víctima haga clic en '
            'nexora-verificacion.xyz y entregue sus credenciales.'
        )
    })

@app.route('/api/indicadores/<msg_id>')
@login_required
def api_indicadores(msg_id):
    import random
    msg = next((m for m in INBOX if m['id'] == msg_id), None)
    if not msg:
        return jsonify({'error': 'No encontrado'}), 404
    todos = msg['indicadores'] + [
        "El mensaje tiene formato HTML",
        "El mensaje fue enviado en horario laboral",
        "El remitente usa un nombre corporativo conocido",
    ]
    random.shuffle(todos)
    return jsonify({'indicadores': todos})

# ─────────────────────────────────────────
#  MAIN
# ─────────────────────────────────────────
if __name__ == '__main__':
    print("\n🌐 Nexora Unified Server")
    print("   http://localhost:5000        → Sitio web corporativo")
    print("   http://localhost:5000/soc    → Portal SOC Lab")
    print("\n   Usuarios SOC:")
    print("   ├── ana.garcia   / Nexora2026!")
    print("   ├── carlos.ruiz  / SecurePass#1")
    print("   └── admin        / Admin123!\n")
    app.run(debug=True, port=5000)
