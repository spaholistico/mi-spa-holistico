-- 1. CREACIÓN DE TABLAS BASE
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  clave_encriptada VARCHAR(255) NOT NULL,
  telefono VARCHAR(50),
  rol VARCHAR(30) DEFAULT 'cliente',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reset_token VARCHAR(255),
  reset_token_expira TIMESTAMP
);

CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  precio NUMERIC(10,2) DEFAULT 0.00,
  categoria VARCHAR(100) DEFAULT 'Cuidado Corporal',
  badge VARCHAR(100) DEFAULT 'Boutique',
  presentacion VARCHAR(150) DEFAULT 'Envase estándar',
  descripcion_corta TEXT,
  ingredientes TEXT,
  beneficios TEXT,
  modo_uso TEXT,
  en_stock BOOLEAN DEFAULT TRUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS servicios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  precio NUMERIC(10,2) DEFAULT 0.00,
  duracion_minutos INT DEFAULT 60,
  descripcion TEXT,
  categoria_area VARCHAR(150) DEFAULT 'Área Masajes & Corporal',
  badge VARCHAR(100) DEFAULT 'Protocolo Especializado',
  abono NUMERIC(10,2) DEFAULT 0.00,
  consiste_en TEXT,
  beneficios TEXT,
  ideal_para TEXT,
  imagen_url TEXT,
  activo BOOLEAN DEFAULT TRUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS citas (
  id SERIAL PRIMARY KEY,
  usuario_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
  servicio_id INT REFERENCES servicios(id) ON DELETE SET NULL,
  fecha_cita DATE NOT NULL,
  hora_cita VARCHAR(30) NOT NULL,
  metodo_pago VARCHAR(100),
  referencia_pago VARCHAR(100),
  comprobante_url TEXT,
  estado VARCHAR(30) DEFAULT 'pendiente',
  notas TEXT,
  codigo_reserva VARCHAR(50),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ASEGURAR COLUMNAS Y ROL POR DEFECTO 'cliente'
ALTER TABLE usuarios ALTER COLUMN rol SET DEFAULT 'cliente';
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS ultimo_cambio_clave TIMESTAMP;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS reset_token_expira TIMESTAMP;

ALTER TABLE productos ADD COLUMN IF NOT EXISTS categoria VARCHAR(100) DEFAULT 'Cuidado Corporal';
ALTER TABLE productos ADD COLUMN IF NOT EXISTS badge VARCHAR(100) DEFAULT 'Boutique';
ALTER TABLE productos ADD COLUMN IF NOT EXISTS presentacion VARCHAR(150) DEFAULT 'Envase estándar';
ALTER TABLE productos ADD COLUMN IF NOT EXISTS descripcion_corta TEXT;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS ingredientes TEXT;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS beneficios TEXT;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS modo_uso TEXT;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS en_stock BOOLEAN DEFAULT TRUE;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE servicios ADD COLUMN IF NOT EXISTS categoria_area VARCHAR(150) DEFAULT 'Área Masajes & Corporal';
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS badge VARCHAR(100) DEFAULT 'Protocolo Especializado';
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS abono NUMERIC(10,2) DEFAULT 0.00;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS consiste_en TEXT;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS beneficios TEXT;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS ideal_para TEXT;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS imagen_url TEXT;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS activo BOOLEAN DEFAULT TRUE;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE citas ADD COLUMN IF NOT EXISTS estado VARCHAR(30) DEFAULT 'pendiente';
ALTER TABLE citas ADD COLUMN IF NOT EXISTS notas TEXT;
ALTER TABLE citas ADD COLUMN IF NOT EXISTS codigo_reserva VARCHAR(50);

-- 3. ÚNICO ADMINISTRADOR: spaholistico31@gmail.com
-- Contraseña encriptada para 'spaholistico123$1.'
INSERT INTO usuarios (nombre, email, clave_encriptada, telefono, rol)
VALUES (
  'Admin Spa Holístico',
  'spaholistico31@gmail.com',
  '$2b$10$LuSRq6SZJNrTS05W.Ncv6uBQRHKEXd9xky2o7bpbR7vT4MpCi99gi',
  '04125199036',
  'admin'
)
ON CONFLICT (email) DO UPDATE
SET rol = 'admin',
    clave_encriptada = EXCLUDED.clave_encriptada;

-- Cualquier otro usuario queda como 'cliente'
UPDATE usuarios
SET rol = 'cliente'
WHERE email <> 'spaholistico31@gmail.com';

-- 4. TABLA DE SUSCRIPCIONES PUSH WEB (Notificaciones en navegador y celular)
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id SERIAL PRIMARY KEY,
  usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
  rol VARCHAR(30) DEFAULT 'cliente',
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABLA DE COMPROBANTES DE PAGO (Almacenamiento definitivo en base de datos)
CREATE TABLE IF NOT EXISTS comprobantes (
  id SERIAL PRIMARY KEY,
  nombre_archivo VARCHAR(255),
  mime_type VARCHAR(100) DEFAULT 'image/jpeg',
  datos_base64 TEXT NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
