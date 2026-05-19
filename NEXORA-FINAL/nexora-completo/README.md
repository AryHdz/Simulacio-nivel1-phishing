# 🛡️ Nexora SOC Lab

**Laboratorio educativo de ciberseguridad tipo Blue Team / SOC**  
Simula el entorno de trabajo de un analista de seguridad que debe identificar correos de phishing dentro de un portal corporativo.

---

## 📋 Tabla de contenidos

- [Descripción del proyecto](#descripción-del-proyecto)
- [Arquitectura](#arquitectura)
- [Estructura de archivos](#estructura-de-archivos)
- [Requisitos](#requisitos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Cómo acceder a cada módulo](#cómo-acceder-a-cada-módulo)
- [Base de datos simulada](#base-de-datos-simulada)
- [Flujo del laboratorio SOC](#flujo-del-laboratorio-soc)
- [API REST](#api-rest)
- [Conectar con base de datos real](#conectar-con-base-de-datos-real)
- [Agregar nuevos usuarios](#agregar-nuevos-usuarios)
- [Agregar nuevos escenarios de phishing](#agregar-nuevos-escenarios-de-phishing)
- [Solución de problemas](#solución-de-problemas)

---

## Descripción del proyecto

Nexora SOC Lab es una simulación educativa de dos módulos integrados en un solo servidor:

| Módulo | Descripción |
|--------|-------------|
| **Sitio web corporativo** | Página de Nexora con navbar, servicios, equipo y contacto |
| **Laboratorio SOC** | Portal de analistas con bandeja de correos, visor de mensajes y herramienta de análisis de phishing |

El botón **"Portal SOC"** del navbar abre un modal de login directamente en el sitio web. Tras autenticarse, el analista accede al panel donde debe clasificar correos como phishing o legítimos y marcar los indicadores de compromiso (IoC) que identifica.

---

## Arquitectura

```
Navegador
   │
   ├── GET  /               → Sitio web corporativo (index.html)
   │         └── [botón Portal SOC] → abre modal de login (sin cambiar de página)
   │
   ├── POST /api/login       → Valida credenciales, crea sesión Flask
   │
   ├── GET  /soc/panel       → Panel del analista SOC (requiere sesión)
   │
   ├── GET  /api/inbox       → Devuelve bandeja de mensajes (requiere sesión)
   ├── GET  /api/indicadores/<id> → Lista de IoC para el ejercicio
   ├── POST /api/analizar    → Evalúa el análisis del analista y devuelve score
   │
   └── POST /api/logout      → Cierra sesión
```

---

## Estructura de archivos

```
nexora-completo/
│
├── app.py                        # Servidor Flask — rutas y API REST
├── requirements.txt              # Dependencias Python
├── README.md                     # Este archivo
│
├── templates/
│   ├── index.html                # Sitio web corporativo + modal SOC integrado
│   ├── login.html                # Login standalone (ruta /soc directa)
│   └── panel.html                # Panel del analista SOC
│
└── static/
    ├── css/
    │   └── style.css             # Estilos del sitio web + SOC modal + panel
    ├── js/
    │   └── script.js             # JavaScript del sitio corporativo
    └── img/
        ├── logo.png              # Logo del navbar (colócalo aquí)
        └── logo-footer.png       # Logo del footer (colócalo aquí)
```

> **Nota sobre los logos:** Si no tienes los archivos `logo.png` y `logo-footer.png`,  
> el sitio funciona igual — los `<img>` tienen `onerror="this.style.display='none'"`.

---

## Requisitos

- **Python** 3.8 o superior
- **pip** (incluido con Python)
- Navegador moderno (Chrome, Firefox, Edge, Safari)
- Conexión a internet para cargar Google Fonts y Font Awesome (opcional; el sitio funciona sin ellos)

---

## Instalación y ejecución

### 1. Descomprime el proyecto

```bash
unzip nexora-completo-modal.zip
cd nexora-completo
```

### 2. (Recomendado) Crea un entorno virtual

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

### 3. Instala las dependencias

```bash
pip install -r requirements.txt
```

Solo se necesita **Flask**. No hay base de datos externa, ni Redis, ni nada más.

### 4. Ejecuta el servidor

```bash
python app.py
```

Verás este mensaje en la terminal:

```
🌐 Nexora Unified Server
   http://localhost:5000        → Sitio web corporativo
   http://localhost:5000/soc    → Portal SOC Lab

   Usuarios SOC:
   ├── ana.garcia   / Nexora2026!
   ├── carlos.ruiz  / SecurePass#1
   └── admin        / Admin123!
```

### 5. Abre el navegador

```
http://localhost:5000
```

---

## Cómo acceder a cada módulo

### Sitio web corporativo

```
http://localhost:5000/
```

Es la página principal de Nexora con navbar, hero, servicios, testimonios y footer.  
El diseño es el original sin modificaciones.

### Portal SOC — desde el sitio web (recomendado)

Haz clic en el botón **"Portal SOC"** del navbar → se abre un modal de login  
sin salir de la página. Ingresa credenciales → redirige a `/soc/panel`.

### Portal SOC — acceso directo

```
http://localhost:5000/soc
```

Página de login independiente, útil si compartes el enlace directo con los estudiantes.

### Panel del analista

```
http://localhost:5000/soc/panel
```

Solo accesible con sesión activa. Si no hay sesión, redirige automáticamente a `/soc`.

---

## Base de datos simulada

Las credenciales y el contenido de los correos viven en `app.py` como diccionarios Python.  
**No se requiere ningún motor de base de datos.**

### Usuarios disponibles

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| `ana.garcia` | `Nexora2026!` | Analista SOC |
| `carlos.ruiz` | `SecurePass#1` | Ingeniero Blue Team |
| `admin` | `Admin123!` | SOC Manager |

### ¿Cómo se validan las contraseñas?

Las contraseñas **nunca se almacenan en texto plano**. Se usa SHA-256:

```
contraseña ingresada → SHA-256 → comparar con hash en USERS_DB
```

El hash de `"Nexora2026!"` es:

```python
import hashlib
hashlib.sha256("Nexora2026!".encode()).hexdigest()
# → 'a3f1...'
```

### Sesiones

Flask gestiona las sesiones con una **cookie firmada** (`session`).  
La sesión dura 2 horas (`app.permanent_session_lifetime`).  
La `secret_key` en producción debe cambiarse a una cadena aleatoria larga:

```python
import secrets
print(secrets.token_hex(32))  # Genera una clave segura
```

---

## Flujo del laboratorio SOC

```
1. Analista abre el sitio web (/)
        ↓
2. Hace clic en "Portal SOC" → modal de login
        ↓
3. Ingresa credenciales → POST /api/login
        ↓
4. Redirige a /soc/panel
        ↓
5. Ve la bandeja de entrada con un correo sospechoso
        ↓
6. Abre el correo → se muestra el email visual (simulación del phishing real)
        ↓
7. Abre la "Herramienta de análisis"
        ↓
8. Clasifica: ¿Phishing o Legítimo?
   Marca los indicadores de compromiso (IoC) que identifica
   Escribe su justificación técnica
        ↓
9. Envía análisis → POST /api/analizar
        ↓
10. Recibe puntuación (0–100) y retroalimentación con todos los IoC reales
```

### Sistema de puntuación

| Acción | Puntos |
|--------|--------|
| Clasificación correcta (Phishing / Legítimo) | +50 pts |
| Cada IoC correctamente identificado | +7 pts |
| **Máximo** | 100 pts |

---

## API REST

Todas las rutas de API devuelven JSON.

### `POST /api/login`

**Body:**
```json
{ "username": "ana.garcia", "password": "Nexora2026!" }
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "mensaje": "Bienvenido, Ana García",
  "usuario": { "nombre": "Ana García", "rol": "Analista SOC", "avatar": "AG" }
}
```

**Respuesta fallida:**
```json
{ "success": false, "mensaje": "Credenciales incorrectas" }
```

---

### `GET /api/session`

Verifica si hay sesión activa.

```json
{ "autenticado": true, "usuario": { "nombre": "...", "rol": "...", ... } }
```

---

### `GET /api/inbox`

Requiere sesión. Devuelve los mensajes de la bandeja.

```json
{
  "mensajes": [
    {
      "id": "msg-001",
      "de_nombre": "Soporte Bancario Nexora",
      "de_email": "soporte@nexora-seguro.net",
      "asunto": "⚠️ ALERTA DE SEGURIDAD...",
      "fecha": "2026-05-02 05:58"
    }
  ]
}
```

---

### `GET /api/indicadores/<msg_id>`

Devuelve lista mezclada de IoC reales y falsos para el ejercicio.

```json
{
  "indicadores": [
    "Dominio del remitente no coincide...",
    "El mensaje fue enviado en horario laboral",
    "URL sospechosa con dominio diferente...",
    ...
  ]
}
```

---

### `POST /api/analizar`

**Body:**
```json
{
  "mensaje_id": "msg-001",
  "es_phishing": true,
  "indicadores_marcados": ["Dominio del remitente no coincide...", "..."],
  "justificacion": "El dominio nexora-seguro.net no es el oficial..."
}
```

**Respuesta:**
```json
{
  "correcto": true,
  "score": 85,
  "es_phishing_real": true,
  "indicadores_reales": ["...", "...", "..."],
  "indicadores_correctos": ["...", "..."],
  "mensaje": "✅ ¡Análisis correcto!",
  "explicacion": "Este es un correo de PHISHING..."
}
```

---

### `POST /api/logout`

Elimina la sesión. Devuelve `{ "success": true }`.

---

## Conectar con base de datos real

### Opción A — SQLite (sin instalar nada extra)

```python
import sqlite3, hashlib

def get_db():
    conn = sqlite3.connect('nexora_soc.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as db:
        db.execute('''
            CREATE TABLE IF NOT EXISTS users (
                username TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL,
                nombre TEXT,
                rol TEXT,
                departamento TEXT,
                avatar TEXT
            )
        ''')
        # Insertar usuario de prueba
        db.execute('''
            INSERT OR IGNORE INTO users VALUES (?,?,?,?,?,?)
        ''', ('ana.garcia',
              hashlib.sha256('Nexora2026!'.encode()).hexdigest(),
              'Ana García', 'Analista SOC', 'Seguridad', 'AG'))
        db.commit()

# En api_login, reemplazar USERS_DB.get(username) por:
def get_user(username):
    with get_db() as db:
        row = db.execute('SELECT * FROM users WHERE username=?', (username,)).fetchone()
        return dict(row) if row else None
```

### Opción B — PostgreSQL

```bash
pip install psycopg2-binary
```

```python
import psycopg2, psycopg2.extras

conn = psycopg2.connect(
    host="localhost",
    database="nexora_soc",
    user="postgres",
    password="tu_password"
)
cursor = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
cursor.execute("SELECT * FROM users WHERE username=%s", (username,))
user = cursor.fetchone()
```

---

## Agregar nuevos usuarios

En `app.py`, en el diccionario `USERS_DB`, añade:

```python
import hashlib

"nuevo.usuario": {
    "password_hash": hashlib.sha256("MiPassword123!".encode()).hexdigest(),
    "nombre": "Nombre Completo",
    "rol": "Analista Jr",
    "departamento": "SOC",
    "avatar": "NC"   # Iniciales (máx. 2 caracteres)
}
```

---

## Agregar nuevos escenarios de phishing

En `app.py`, añade un elemento a la lista `INBOX`:

```python
{
    "id": "msg-002",
    "de_nombre": "IT Helpdesk",
    "de_email": "soporte@nexora-it-support.net",   # Dominio falso
    "para": "todos@nexora.com",
    "asunto": "🔐 Actualización obligatoria de contraseña",
    "fecha": "2026-05-03 09:15",
    "cuerpo": "...",
    "url_sospechosa": "http://nexora-reset.xyz/password",
    "es_phishing": True,
    "indicadores": [
        "Dominio falso: nexora-it-support.net",
        "Urgencia: 'obligatoria'",
        "URL de diferente dominio: nexora-reset.xyz",
        ...
    ]
}
```

---

## Solución de problemas

### El servidor no inicia

```bash
# Verificar versión de Python
python --version   # Debe ser 3.8+

# Verificar que Flask esté instalado
pip show flask

# Reinstalar si es necesario
pip install flask --upgrade
```

### Error: "Address already in use"

El puerto 5000 está ocupado. Cambia el puerto en `app.py`:

```python
app.run(debug=True, port=5001)   # Usa el puerto que prefieras
```

### El modal SOC no aparece al hacer clic

Verifica en la consola del navegador (F12 → Console) si hay errores JavaScript.  
El más común es que Flask no esté corriendo y el fetch a `/api/session` falle.

### Las imágenes del logo no se ven

Coloca `logo.png` y `logo-footer.png` en la carpeta `static/img/`.  
El sitio funciona sin ellas (se ocultan automáticamente).

### La sesión expira muy rápido

Cambia la duración en `app.py`:

```python
app.permanent_session_lifetime = timedelta(hours=8)  # 8 horas
```

---

## Objetivo educativo

Este laboratorio enseña a identificar los siguientes vectores de ataque de ingeniería social:

| Técnica | Ejemplo en el escenario |
|---------|------------------------|
| **Typosquatting** | `nexora-seguro.net` en lugar de `nexora.com` |
| **Urgencia artificial** | "Tienes 2 horas o tu cuenta se bloqueará" |
| **Suplantación de identidad** | Nombre real (`Soporte Bancario Nexora`), email falso |
| **URL maliciosa** | `nexora-verificacion.xyz` distinto al dominio oficial |
| **Amenaza de consecuencias** | "Se reportará a la unidad de fraudes financieros" |
| **Inconsistencias geográficas** | Teléfono español (+34) en empresa mexicana |

---

> ⚠️ **Uso exclusivamente educativo.** Este proyecto simula amenazas reales  
> con fines de formación en entornos de laboratorio controlados.

---

*Nexora SOC Lab — 2026*
