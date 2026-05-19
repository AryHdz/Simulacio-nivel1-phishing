# 🔐 Simulación de Análisis de Phishing – SOC Nivel 1

[![Status](https://img.shields.io/badge/status-completado-brightgreen)]()
[![SOC](https://img.shields.io/badge/SOC-Nivel%201-blue)]()
[![License](https://img.shields.io/badge/license-educativo-lightgrey)]()

## 📌 Descripción General

Este proyecto consiste en una **simulación práctica de análisis de phishing**, desarrollada a través de una página web de una empresa ficticia llamada **Nexora**.

El enfoque principal está basado en la ejecución simulada de un **analista SOC de primer nivel**, donde se recrea el proceso de **triage y monitoreo inicial** de un correo sospechoso.

> ⚠️ **Nota importante:** Este proyecto es **completamente educativo** y se ejecuta en entorno local. No se almacena ni procesa información real.

---

## 🎯 Objetivo del Proyecto

Recrear un escenario realista donde un **analista SOC Nivel 1**:

| Fase | Acción |
|------|--------|
| 1️⃣ | Recibe una alerta o reporte de correo sospechoso |
| 2️⃣ | Realiza un **triage inicial** del incidente |
| 3️⃣ | Identifica indicadores básicos de phishing |
| 4️⃣ | Escala el incidente al Nivel 2 o lo descarta |

---

## 🧠 Contexto SOC Nivel 1

El **Nivel 1** es la primera línea de defensa. Sus tareas principales incluyen:

| Área | Descripción |
|------|-------------|
| 📡 **Monitoreo** | Vigilancia constante de alertas y eventos |
| 🏷️ **Triage** | Clasificación y priorización de incidentes |
| 🔍 **Análisis básico** | Identificación de indicadores evidentes |
| 📤 **Escalamiento** | Derivación al Nivel 2 cuando es necesario |

### Diferencia con SOC Nivel 2

| Aspecto | SOC Nivel 1 | SOC Nivel 2 |
|---------|-------------|-------------|
| Profundidad | Análisis superficial | Análisis profundo |
| Herramientas | Básicas (bandeja, alertas) | Avanzadas (simulación) |
| Responsabilidad | Triage y monitoreo | Investigación y validación |
| Escalamiento | Deriva a Nivel 2 | Resuelve o genera respuesta |

---

## 🖥️ Vistas del Proyecto

### 1. 🔐 Login del Analista SOC

![Login del Analista SOC](./images/login.png)

*Pantalla de acceso al laboratorio SOC Nivel 1.*

**Usuarios de prueba disponibles:**
- `ana.garcia`
- `carlos.ruiz`
- `admin`

---

### 2. 📧 Bandeja de Entrada – Alerta Inicial

![Correo de Phishing](./images/correo-phishing.png)

*El analista Nivel 1 recibe un correo reportado como sospechoso por un usuario o detectado por el sistema.*

**Detalles del correo:**
| Campo | Valor |
|-------|-------|
| **De** | Soporte Bancario Nexora <soporte@nexora-seguro.net> |
| **Para** | finanzas@nexora.com |
| **Asunto** | ALERTA DE SEGURIDAD: Cuenta bloqueada |
| **Enlace** | http://nexora-verificacion.xyz/secure/login |

---

### 3. ✅ Resultado del Triage

![Resultado del Análisis](./images/resultado-analisis.png)

*El analista Nivel 1 documenta los hallazgos y determina que el incidente debe escalarse al Nivel 2.*

**Puntuación de riesgo:** 99/100 – **PHISHING CONFIRMADO**

---

## 🔍 Indicadores Básicos de Phishing (Nivel 1)

| # | Indicador | ¿Qué debe identificar el Nivel 1? |
|---|-----------|-----------------------------------|
| 1 | **Remitente sospechoso** | El dominio no coincide con la empresa |
| 2 | **URL extraña** | El enlace no pertenece al dominio oficial |
| 3 | **Urgencia** | Mensajes que piden acción inmediata |
| 4 | **Amenazas** | "Su cuenta será bloqueada" |
| 5 | **Solicitud de datos** | Piden contraseñas o información personal |

---

## 📋 Flujo de Trabajo del SOC Nivel 1
