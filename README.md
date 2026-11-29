# 🌿 Mi Spa Holístico — Santuario de Salud & Bienestar

Plataforma web integral para **Mi Spa Holístico**, dirigida por la **Lic. Miriam Martínez** (Dirección Terapéutica & Enfermera Especialista). Incluye catálogo interactivo de servicios terapéuticos, boutique de productos botánicos con cesta de compras multiproducto, asistente de reservas de citas con bloqueo dinámico de horarios y panel de administración clínica.

---

## 🚀 Inicio Rápido (Local)

### 1. Requisitos Previos
* **Node.js** (v18+)
* **PostgreSQL** (base de datos relacional)

### 2. Configurar Variables de Entorno
Copia `.env.example` a `.env` y configura tus credenciales de PostgreSQL y correo:
```bash
cp .env.example .env
```

### 3. Iniciar el Servidor Backend (API Node.js)
```bash
npm run server
```
*Corre en: `http://localhost:5000`*

### 4. Iniciar la Aplicación Web (Frontend Vite + React)
En otra terminal:
```bash
npm run dev
```
*Abre en: `http://localhost:3000`*

---

## 🛠️ Comandos Disponibles

* `npm run dev`: Inicia el servidor de desarrollo Vite con Hot Module Replacement (HMR).
* `npm run build`: Compila la aplicación optimizada para producción en `dist/`.
* `npm run server`: Inicia el servidor backend Express con PostgreSQL y subida de comprobantes.
* `npm run lint`: Ejecuta el análisis estático de tipos con TypeScript (`tsc --noEmit`).
* `npm run preview`: Previsualiza la compilación de producción localmente.
* `npm run clean`: Limpia la carpeta de compilación `dist/`.

---

## 📁 Arquitectura del Proyecto

* **`public/`**: Fotografías oficiales de tratamientos, logo y capturas de comprobantes.
* **`src/components/`**: Componentes visuales y modales (Catálogo, Tienda, Asistente de Citas, Panel Admin).
* **`src/data/`**: Modelos de datos, almacenamiento local y utilidades (servicios, productos, reservas, api).
* **`server.js`**: API RESTful en Express (autenticación, citas, carga de comprobantes y recuperación de contraseña).
* **`database_migration.sql`**: Esquema de base de datos PostgreSQL.
