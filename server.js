import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { createRequire } from 'module';
import pool from './db.js';
import dotenv from 'dotenv';

const require = createRequire(import.meta.url);
const webpush = require('web-push');

dotenv.config();

// Configuración de Notificaciones Push Web (VAPID)
const VAPID_PUBLIC_KEY =
  process.env.VAPID_PUBLIC_KEY ||
  'BCsoFiCG-HKOUHYs6H7omsFQxuxxvgNmDNqZxMHae4Ms3s8nqY1ULuTblPq3PjI0taWP-DpqIuebotEJlKgC1Tc';
const VAPID_PRIVATE_KEY =
  process.env.VAPID_PRIVATE_KEY ||
  'Dlr6o_N_9bOJhYMukl_z37IQFVBoOA3QnVEdoDrPQZk';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:spaholistico31@gmail.com';

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

// Asegurar tablas auxiliares (push_subscriptions y comprobantes) al iniciar el servidor
async function ensureAuxTables() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS push_subscriptions (
        id SERIAL PRIMARY KEY,
        usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
        rol VARCHAR(30) DEFAULT 'cliente',
        endpoint TEXT UNIQUE NOT NULL,
        p256dh TEXT NOT NULL,
        auth TEXT NOT NULL,
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS comprobantes (
        id SERIAL PRIMARY KEY,
        nombre_archivo VARCHAR(255),
        mime_type VARCHAR(100) DEFAULT 'image/jpeg',
        datos_base64 TEXT NOT NULL,
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS ultimo_cambio_clave TIMESTAMP
    `);
  } catch (err) {
    console.warn('Aviso al verificar tablas auxiliares:', err.message);
  }
}
ensureAuxTables();

const app = express();
app.set('trust proxy', 1);
app.use(cors());
// Permitir payloads de hasta 10mb para subida de fotos en base64 desde el dispositivo
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ==============================================================================
// 0. HEALTH CHECK (Para despertar Render rápido desde el frontend)
// ==============================================================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==============================================================================
// 1. RUTAS DE USUARIOS Y AUTENTICACIÓN
// ==============================================================================

// Inicio de Sesión (Login)
app.post('/api/usuarios/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Por favor ingresa tu correo y contraseña.' });
  }

  const cleanEmail = String(email).trim().toLowerCase();

  try {
    const result = await pool.query(
      'SELECT id, nombre, email, clave_encriptada, telefono, rol FROM usuarios WHERE LOWER(email) = $1',
      [cleanEmail]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Correo o contraseña incorrectos.' });
    }

    const usuario = result.rows[0];
    const passwordValida = await bcrypt.compare(password, usuario.clave_encriptada);

    if (!passwordValida) {
      return res.status(400).json({ error: 'Correo o contraseña incorrectos.' });
    }

    res.json({
      status: 'success',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        telefono: usuario.telefono,
        rol: usuario.rol || 'cliente'
      }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({ error: 'Error interno del servidor al iniciar sesión.' });
  }
});

// Registro de Nuevos Usuarios
app.post('/api/usuarios/registro', async (req, res) => {
  const { nombre, email, telefono, password, rol = 'cliente' } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, correo y contraseña son obligatorios.' });
  }

  const cleanEmail = String(email).trim().toLowerCase();

  try {
    const existe = await pool.query('SELECT id FROM usuarios WHERE LOWER(email) = $1', [cleanEmail]);
    if (existe.rows.length > 0) {
      return res.status(400).json({ error: 'El correo ya está registrado.' });
    }

    const salt = await bcrypt.genSalt(10);
    const clave_encriptada = await bcrypt.hash(password, salt);

    const result = await pool.query(
      'INSERT INTO usuarios (nombre, email, clave_encriptada, telefono, rol) VALUES ($1, $2, $3, $4, $5) RETURNING id, nombre, email, telefono, rol',
      [nombre.trim(), cleanEmail, clave_encriptada, telefono, rol]
    );

    res.status(201).json({
      status: 'success',
      usuario: result.rows[0]
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({ error: 'Error interno del servidor al registrar.' });
  }
});

// Listar Usuarios (Solo Admin)
app.get('/api/usuarios', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, nombre, email, telefono, rol, fecha_creacion FROM usuarios ORDER BY id ASC'
    );
    res.json({ status: 'success', data: result.rows });
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    res.status(500).json({ error: 'Error al obtener usuarios.' });
  }
});

// ==============================================================================
// SISTEMA DE RECUPERACIÓN DE CONTRASEÑA DIRECTA (CORREO + TELÉFONO + LÍMITE 7 DÍAS)
// ==============================================================================

const PASSWORD_RESET_COOLDOWN_DAYS = 7;

function normalizePhoneDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  // Comparar últimos 10 dígitos para aceptar 0412..., 412..., +58412...
  return digits.length > 10 ? digits.slice(-10) : digits;
}

app.post('/api/auth/reset-password-direct', async (req, res) => {
  const { email, telefono, newPassword } = req.body;

  if (!email || !telefono || !newPassword) {
    return res.status(400).json({
      error: 'Correo electrónico, teléfono registrado y nueva contraseña son obligatorios.',
    });
  }

  if (String(newPassword).length < 4) {
    return res.status(400).json({
      error: 'La nueva contraseña debe tener al menos 4 caracteres.',
    });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const inputPhone = normalizePhoneDigits(telefono);

  if (inputPhone.length < 7) {
    return res.status(400).json({
      error: 'Ingresa un número de teléfono válido (al menos 7 dígitos).',
    });
  }

  try {
    const result = await pool.query(
      'SELECT id, nombre, email, telefono, rol, ultimo_cambio_clave FROM usuarios WHERE LOWER(email) = $1',
      [cleanEmail]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'No encontramos ninguna cuenta registrada con ese correo electrónico.',
      });
    }

    const usuario = result.rows[0];

    // Proteger cuenta de administrador frente a cambios públicos
    if (usuario.rol === 'admin' || cleanEmail === 'spaholistico31@gmail.com') {
      return res.status(403).json({
        error: 'La cuenta de administrador está protegida y no puede restablecerse desde esta pantalla.',
      });
    }

    const savedPhone = normalizePhoneDigits(usuario.telefono);
    if (!savedPhone || savedPhone !== inputPhone) {
      return res.status(400).json({
        error: 'El número de teléfono no coincide con el registrado en esta cuenta.',
      });
    }

    // Verificar límite de 1 cambio cada 7 días
    if (usuario.ultimo_cambio_clave) {
      const lastChangeMs = new Date(usuario.ultimo_cambio_clave).getTime();
      const cooldownMs = PASSWORD_RESET_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
      const elapsedMs = Date.now() - lastChangeMs;

      if (elapsedMs < cooldownMs) {
        const remainingDays = Math.ceil((cooldownMs - elapsedMs) / (24 * 60 * 60 * 1000));
        return res.status(429).json({
          error: `Ya cambiaste tu contraseña recientemente. Por seguridad, podrás volver a cambiarla en ${remainingDays} ${remainingDays === 1 ? 'día' : 'días'}.`,
          remainingDays,
        });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const clave_encriptada = await bcrypt.hash(String(newPassword), salt);

    await pool.query(
      'UPDATE usuarios SET clave_encriptada = $1, ultimo_cambio_clave = NOW(), reset_token = NULL, reset_token_expira = NULL WHERE id = $2',
      [clave_encriptada, usuario.id]
    );

    res.json({
      status: 'success',
      message: '¡Tu contraseña ha sido actualizada con éxito! Ya puedes iniciar sesión.',
    });
  } catch (error) {
    console.error('Error al restablecer contraseña directa:', error);
    res.status(500).json({ error: 'Error interno del servidor al actualizar la contraseña.' });
  }
});

// ==============================================================================
// 2. RUTAS DE PRODUCTOS BOUTIQUE
// ==============================================================================

// Listar todos los productos
app.get('/api/productos', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM productos ORDER BY id DESC'
    );
    res.json({ status: 'success', data: result.rows });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ error: 'Error al consultar productos.' });
  }
});

// Crear nuevo producto
app.post('/api/productos', async (req, res) => {
  const {
    nombre,
    categoria = 'Cuidado Corporal',
    badge = 'Boutique',
    precio,
    presentacion = 'Envase estándar',
    descripcion_corta,
    descripcion,
    ingredientes,
    beneficios,
    modo_uso,
    imagen_url,
    en_stock = true
  } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO productos 
       (nombre, categoria, badge, precio, presentacion, descripcion_corta, descripcion, ingredientes, beneficios, modo_uso, imagen_url, en_stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        nombre,
        categoria,
        badge,
        precio,
        presentacion,
        descripcion_corta || nombre,
        descripcion || descripcion_corta || nombre,
        ingredientes || 'Fórmula botánica y homeopática natural.',
        beneficios || 'Bienestar integral.',
        modo_uso || 'Aplicar según indicación terapéutica.',
        imagen_url,
        en_stock
      ]
    );

    res.status(201).json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ error: 'Error al guardar el nuevo producto.' });
  }
});

// Actualizar producto existente
app.put('/api/productos/:id', async (req, res) => {
  const { id } = req.params;
  const {
    nombre,
    categoria,
    badge,
    precio,
    presentacion,
    descripcion_corta,
    descripcion,
    ingredientes,
    beneficios,
    modo_uso,
    imagen_url,
    en_stock
  } = req.body;

  try {
    const result = await pool.query(
      `UPDATE productos SET 
       nombre = COALESCE($1, nombre),
       categoria = COALESCE($2, categoria),
       badge = COALESCE($3, badge),
       precio = COALESCE($4, precio),
       presentacion = COALESCE($5, presentacion),
       descripcion_corta = COALESCE($6, descripcion_corta),
       descripcion = COALESCE($7, descripcion),
       ingredientes = COALESCE($8, ingredientes),
       beneficios = COALESCE($9, beneficios),
       modo_uso = COALESCE($10, modo_uso),
       imagen_url = COALESCE($11, imagen_url),
       en_stock = COALESCE($12, en_stock)
       WHERE id = $13
       RETURNING *`,
      [
        nombre,
        categoria,
        badge,
        precio,
        presentacion,
        descripcion_corta,
        descripcion,
        ingredientes,
        beneficios,
        modo_uso,
        imagen_url,
        en_stock,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ error: 'Error al actualizar el producto.' });
  }
});

// Eliminar producto
app.delete('/api/productos/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM productos WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }
    res.json({ status: 'success', message: 'Producto eliminado correctamente.', id });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ error: 'Error al eliminar el producto.' });
  }
});

// ==============================================================================
// 3. RUTAS DE SERVICIOS Y TERAPIAS
// ==============================================================================

// Listar todos los servicios activos
app.get('/api/servicios', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM servicios WHERE activo = true ORDER BY id ASC'
    );
    res.json({ status: 'success', data: result.rows });
  } catch (error) {
    console.error('Error al obtener servicios:', error);
    res.status(500).json({ error: 'Error al consultar servicios.' });
  }
});

// Crear nuevo servicio / terapia
app.post('/api/servicios', async (req, res) => {
  const {
    nombre,
    categoria_area = 'Área Masajes & Corporal',
    badge = 'Protocolo Especializado',
    precio,
    abono,
    duracion_minutos = 60,
    descripcion,
    consiste_en,
    beneficios,
    ideal_para,
    imagen_url,
    activo = true
  } = req.body;

  try {
    const calculatedDeposit = abono !== undefined ? abono : (Number(precio) || 0) / 2;

    const result = await pool.query(
      `INSERT INTO servicios 
       (nombre, categoria_area, badge, precio, abono, duracion_minutos, descripcion, consiste_en, beneficios, ideal_para, imagen_url, activo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        nombre,
        categoria_area,
        badge,
        precio,
        calculatedDeposit,
        duracion_minutos,
        descripcion || consiste_en || nombre,
        consiste_en || descripcion || nombre,
        beneficios || 'Alivio y bienestar integral.',
        ideal_para || 'Público general que busca salud y equilibrio.',
        imagen_url,
        activo
      ]
    );

    res.status(201).json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear servicio:', error);
    res.status(500).json({ error: 'Error al guardar el nuevo servicio.' });
  }
});

// Actualizar servicio existente
app.put('/api/servicios/:id', async (req, res) => {
  const { id } = req.params;
  const {
    nombre,
    categoria_area,
    badge,
    precio,
    abono,
    duracion_minutos,
    descripcion,
    consiste_en,
    beneficios,
    ideal_para,
    imagen_url,
    activo
  } = req.body;

  try {
    const result = await pool.query(
      `UPDATE servicios SET 
       nombre = COALESCE($1, nombre),
       categoria_area = COALESCE($2, categoria_area),
       badge = COALESCE($3, badge),
       precio = COALESCE($4, precio),
       abono = COALESCE($5, abono),
       duracion_minutos = COALESCE($6, duracion_minutos),
       descripcion = COALESCE($7, descripcion),
       consiste_en = COALESCE($8, consiste_en),
       beneficios = COALESCE($9, beneficios),
       ideal_para = COALESCE($10, ideal_para),
       imagen_url = COALESCE($11, imagen_url),
       activo = COALESCE($12, activo)
       WHERE id = $13
       RETURNING *`,
      [
        nombre,
        categoria_area,
        badge,
        precio,
        abono,
        duracion_minutos,
        descripcion,
        consiste_en,
        beneficios,
        ideal_para,
        imagen_url,
        activo,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Servicio no encontrado.' });
    }

    res.json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar servicio:', error);
    res.status(500).json({ error: 'Error al actualizar el servicio.' });
  }
});

// Eliminar servicio
app.delete('/api/servicios/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM servicios WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Servicio no encontrado.' });
    }
    res.json({ status: 'success', message: 'Servicio eliminado correctamente.', id });
  } catch (error) {
    console.error('Error al eliminar servicio:', error);
    res.status(500).json({ error: 'Error al eliminar el servicio.' });
  }
});

// ==============================================================================
// 4. RUTAS DE CITAS Y RESERVAS
// ==============================================================================

function formatTimeSlot12h(timeStr) {
  if (!timeStr) return "09:00 AM";
  const str = String(timeStr).trim();
  if (str.toUpperCase().includes("AM") || str.toUpperCase().includes("PM")) return str;
  const parts = str.split(":");
  let h = parseInt(parts[0], 10);
  if (isNaN(h)) return str;
  const m = parts[1] || "00";
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h.toString().padStart(2, "0")}:${m} ${ampm}`;
}

// Consultar horarios ocupados/reservados para una fecha específica (público para el calendario)
app.get('/api/citas/ocupadas', async (req, res) => {
  const { fecha } = req.query;
  if (!fecha) {
    return res.status(400).json({ error: 'El parámetro fecha (YYYY-MM-DD) es requerido.' });
  }

  try {
    const result = await pool.query(
      `SELECT hora_cita, estado
       FROM citas
       WHERE fecha_cita = $1
         AND COALESCE(estado, 'pendiente') <> 'cancelada'`,
      [String(fecha)]
    );

    const uniqueSlots = Array.from(
      new Set(result.rows.map((r) => formatTimeSlot12h(r.hora_cita)))
    );

    res.json({ status: 'success', fecha: String(fecha), ocupados: uniqueSlots });
  } catch (error) {
    console.error('Error al consultar horarios ocupados:', error);
    res.status(500).json({ error: 'Error al consultar disponibilidad.' });
  }
});

// Listar todas las citas (para el panel del administrador/terapeuta)
app.get('/api/citas', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        u.nombre AS cliente_nombre,
        u.email AS cliente_email,
        u.telefono AS cliente_telefono,
        s.nombre AS servicio_nombre,
        s.precio AS servicio_precio,
        s.abono AS servicio_abono
      FROM citas c
      LEFT JOIN usuarios u ON c.usuario_id = u.id
      LEFT JOIN servicios s ON c.servicio_id = s.id
      ORDER BY c.id DESC
    `);

    // Formatear filas para que el frontend reciba datos uniformes y robustos
    const formatted = result.rows.map(row => {
      let clientName = row.cliente_nombre;
      let clientPhone = row.cliente_telefono;
      let clientEmail = row.cliente_email;

      // Si el cliente no está en la tabla usuarios o es genérico, intentar extraer de notas
      if ((!clientName || clientName === 'Cliente Prueba') && row.notas) {
        const nameMatch = row.notas.match(/\[Cliente:\s*([^|\]]+)/i);
        if (nameMatch && nameMatch[1]) {
          clientName = nameMatch[1].trim();
        }
        const phoneMatch = row.notas.match(/Tel:\s*([^\]]+)/i);
        if (phoneMatch && phoneMatch[1]) {
          clientPhone = phoneMatch[1].trim();
        }
      }

      return {
        ...row,
        fecha_reserva: row.fecha_reserva || row.fecha_creacion || new Date().toISOString(),
        cliente_nombre: clientName || 'Cliente',
        cliente_telefono: clientPhone || 'No especificado',
        cliente_email: clientEmail || '',
        hora_cita: formatTimeSlot12h(row.hora_cita),
        fecha_cita: row.fecha_cita
      };
    });

    res.json({ status: 'success', data: formatted });
  } catch (error) {
    console.error('Error al obtener citas:', error);
    res.status(500).json({ error: 'Error al consultar las citas.' });
  }
});

// Validar si una fecha y hora ya pasaron tomando como referencia la hora oficial de Venezuela (UTC-4)
function isCitaInPastVenezuela(fechaCita, horaCita) {
  if (!fechaCita || !horaCita) return false;
  const dateParts = String(fechaCita).split('T')[0].split('-').map((n) => parseInt(n, 10));
  if (dateParts.length !== 3 || dateParts.some(isNaN)) return false;

  const horaStr = String(horaCita).trim().toUpperCase();
  let hours = 0;
  let minutes = 0;

  const ampmMatch = horaStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (ampmMatch) {
    hours = parseInt(ampmMatch[1], 10);
    minutes = parseInt(ampmMatch[2], 10);
    if (ampmMatch[3] === 'PM' && hours !== 12) hours += 12;
    if (ampmMatch[3] === 'AM' && hours === 12) hours = 0;
  } else {
    const h24Match = horaStr.match(/^(\d{1,2}):(\d{2})/);
    if (!h24Match) return false;
    hours = parseInt(h24Match[1], 10);
    minutes = parseInt(h24Match[2], 10);
  }

  // Hora solicitada representada como timestamp UTC-equivalente para comparar contra Venezuela (UTC-4)
  const requestedMs = Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2], hours, minutes, 0, 0);
  const venezuelaNowMs = Date.now() - 4 * 60 * 60 * 1000;
  return requestedMs <= venezuelaNowMs;
}

// Registrar nueva cita desde el asistente frontend
app.post('/api/citas', async (req, res) => {
  const {
    usuario_id,
    servicio_id,
    servicio_nombre,
    cliente_nombre,
    cliente_telefono,
    cliente_email,
    fecha_cita,
    hora_cita,
    metodo_pago,
    referencia_pago,
    comprobante_url,
    codigo_reserva,
    notas = ''
  } = req.body;

  try {
    // 0. Validar que la fecha y horario no hayan pasado ya (hora Venezuela UTC-4)
    if (isCitaInPastVenezuela(fecha_cita, hora_cita)) {
      return res.status(400).json({
        error: 'No se puede agendar en una fecha u horario que ya pasó. Por favor selecciona otro horario.',
      });
    }

    // 0.5 Validar que el horario no esté ya reservado en esa fecha
    const existingSlot = await pool.query(
      `SELECT id, hora_cita FROM citas
       WHERE fecha_cita = $1
         AND COALESCE(estado, 'pendiente') <> 'cancelada'`,
      [fecha_cita]
    );
    const requestedSlot12h = formatTimeSlot12h(hora_cita);
    const alreadyBooked = existingSlot.rows.some(
      (r) => formatTimeSlot12h(r.hora_cita) === requestedSlot12h
    );
    if (alreadyBooked) {
      return res.status(409).json({
        error: 'Este horario ya está reservado para esa fecha. Por favor selecciona otro horario disponible.',
      });
    }

    // 1. Resolver usuario_id real
    let resolvedUserId = null;
    if (usuario_id && !isNaN(parseInt(usuario_id, 10)) && parseInt(usuario_id, 10) > 0) {
      const uCheck = await pool.query('SELECT id FROM usuarios WHERE id = $1', [parseInt(usuario_id, 10)]);
      if (uCheck.rows.length > 0) {
        resolvedUserId = uCheck.rows[0].id;
      }
    }

    if (!resolvedUserId && cliente_email) {
      const uEmailCheck = await pool.query('SELECT id FROM usuarios WHERE LOWER(email) = LOWER($1)', [cliente_email.trim()]);
      if (uEmailCheck.rows.length > 0) {
        resolvedUserId = uEmailCheck.rows[0].id;
      }
    }

    // 2. Resolver servicio_id real
    let resolvedServicioId = null;
    if (servicio_id && !isNaN(parseInt(servicio_id, 10)) && parseInt(servicio_id, 10) > 0) {
      const sCheck = await pool.query('SELECT id FROM servicios WHERE id = $1', [parseInt(servicio_id, 10)]);
      if (sCheck.rows.length > 0) {
        resolvedServicioId = sCheck.rows[0].id;
      }
    }

    if (!resolvedServicioId && servicio_nombre) {
      const sNameCheck = await pool.query(
        'SELECT id FROM servicios WHERE LOWER(nombre) = LOWER($1) OR LOWER(nombre) LIKE $2 LIMIT 1',
        [servicio_nombre.trim(), `%${servicio_nombre.trim().toLowerCase()}%`]
      );
      if (sNameCheck.rows.length > 0) {
        resolvedServicioId = sNameCheck.rows[0].id;
      }
    }

    if (!resolvedServicioId) {
      const defaultServ = await pool.query('SELECT id FROM servicios ORDER BY id ASC LIMIT 1');
      if (defaultServ.rows.length > 0) {
        resolvedServicioId = defaultServ.rows[0].id;
      }
    }

    // 3. Etiquetar notas con nombre y teléfono del cliente para máxima persistencia
    let finalNotas = notas || '';
    if (cliente_nombre && !finalNotas.includes('[Cliente:')) {
      finalNotas = `[Cliente: ${cliente_nombre} | Tel: ${cliente_telefono || 'N/A'}] ${finalNotas}`.trim();
    }

    const nuevaCita = await pool.query(
      `INSERT INTO citas 
       (usuario_id, servicio_id, fecha_cita, hora_cita, metodo_pago, referencia_pago, comprobante_url, estado, notas, codigo_reserva) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pendiente', $8, $9) 
       RETURNING *`,
      [resolvedUserId, resolvedServicioId, fecha_cita, hora_cita, metodo_pago, referencia_pago, comprobante_url, finalNotas, codigo_reserva]
    );

    const citaCreada = nuevaCita.rows[0];

    // Notificar por Push Web a la Licenciada / Administradores (asíncrono sin bloquear respuesta)
    notifyAdminsNewBooking({
      citaId: citaCreada.id,
      clientName: cliente_nombre || 'Un paciente',
      serviceName: servicio_nombre || 'un servicio de spa',
      fechaCita: fecha_cita,
      horaCita: hora_cita,
      codigoReserva: codigo_reserva,
    }).catch((e) => console.warn('Aviso push admin:', e.message));

    res.status(201).json({ status: 'success', data: citaCreada });
  } catch (err) {
    console.error('Error al registrar cita:', err.message);
    res.status(500).json({ error: 'Error al registrar la cita.' });
  }
});

// Modificar datos generales de una cita (reagendar, notas, etc.)
app.put('/api/citas/:id', async (req, res) => {
  const rawId = req.params.id;
  const numId = parseInt(rawId.toString().replace(/^db-/, ''), 10);
  const {
    fecha_cita,
    hora_cita,
    estado,
    notas,
    metodo_pago,
    referencia_pago,
    servicio_id
  } = req.body;

  try {
    if (isNaN(numId)) {
      return res.status(400).json({ error: 'ID de cita inválido.' });
    }

    const prevRes = await pool.query('SELECT estado FROM citas WHERE id = $1', [numId]);
    const prevEstado = prevRes.rows[0]?.estado;

    const result = await pool.query(
      `UPDATE citas SET
        fecha_cita = COALESCE($1, fecha_cita),
        hora_cita = COALESCE($2, hora_cita),
        estado = COALESCE($3, estado),
        notas = COALESCE($4, notas),
        metodo_pago = COALESCE($5, metodo_pago),
        referencia_pago = COALESCE($6, referencia_pago),
        servicio_id = COALESCE($7, servicio_id)
       WHERE id = $8
       RETURNING *`,
      [fecha_cita, hora_cita, estado, notas, metodo_pago, referencia_pago, servicio_id, numId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cita no encontrada.' });
    }

    // Si la cita pasó a estado 'confirmada', enviar notificación Push al usuario
    if (estado === 'confirmada' && prevEstado !== 'confirmada') {
      notifyClientBookingConfirmed(numId).catch((e) =>
        console.warn('Aviso push cliente:', e.message)
      );
    }

    res.json({ status: 'success', message: 'Cita actualizada.', data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar cita:', error);
    res.status(500).json({ error: 'Error al actualizar la cita.' });
  }
});

// Cambiar estado de la cita (confirmada, completada, cancelada)
app.put('/api/citas/:id/estado', async (req, res) => {
  const rawId = req.params.id;
  const numId = parseInt(rawId.toString().replace(/^db-/, ''), 10);
  const { estado, notas } = req.body;

  try {
    if (isNaN(numId)) {
      return res.status(400).json({ error: 'ID de cita inválido.' });
    }

    const result = await pool.query(
      'UPDATE citas SET estado = COALESCE($1, estado), notas = COALESCE($2, notas) WHERE id = $3 RETURNING *',
      [estado, notas, numId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cita no encontrada.' });
    }

    // Cuando la licenciada acepta/confirma la reserva, enviar Push Web al cliente
    if (estado === 'confirmada') {
      notifyClientBookingConfirmed(numId).catch((e) =>
        console.warn('Aviso push cliente:', e.message)
      );
    }

    res.json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar estado de la cita:', error);
    res.status(500).json({ error: 'Error al actualizar la cita.' });
  }
});

// Eliminar definitivamente una cita de la base de datos
app.delete('/api/citas/:id', async (req, res) => {
  const rawId = req.params.id;
  const numId = parseInt(rawId.toString().replace(/^db-/, ''), 10);

  try {
    let result;
    if (!isNaN(numId)) {
      result = await pool.query('DELETE FROM citas WHERE id = $1 RETURNING *', [numId]);
    }

    if (!result || result.rows.length === 0) {
      result = await pool.query('DELETE FROM citas WHERE codigo_reserva = $1 RETURNING *', [rawId]);
    }

    if (!result || result.rows.length === 0) {
      return res.status(404).json({ error: 'Cita no encontrada para eliminar.' });
    }

    res.json({ status: 'success', message: 'Cita eliminada correctamente de la base de datos.', data: result.rows[0] });
  } catch (error) {
    console.error('Error al eliminar cita:', error);
    res.status(500).json({ error: 'Error al eliminar la cita.' });
  }
});

// Subir y alojar comprobante de pago de forma DEFINITIVA en PostgreSQL (sin vencimiento)
app.post('/api/upload-comprobante', async (req, res) => {
  const { image, filename } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'No se envió imagen' });
  }

  try {
    const dataUrlMatch = String(image).match(/^data:([^;]+);base64,(.+)$/s);
    const mimeType = dataUrlMatch ? dataUrlMatch[1] : 'image/jpeg';
    const base64Data = dataUrlMatch ? dataUrlMatch[2] : String(image).replace(/^data:[^;]+;base64,/, '');

    const extFromMime = mimeType.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
    const safeFilename = (filename || `capture-${Date.now()}.${extFromMime}`).slice(0, 240);

    const inserted = await pool.query(
      `INSERT INTO comprobantes (nombre_archivo, mime_type, datos_base64)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [safeFilename, mimeType, base64Data]
    );

    const comprobanteId = inserted.rows[0].id;
    const host = req.get('host') || 'localhost:5000';
    const forwardedProto = req.headers['x-forwarded-proto'];
    const protocol = (typeof forwardedProto === 'string' ? forwardedProto.split(',')[0].trim() : null) || req.protocol || 'http';
    const permanentUrl = `${protocol}://${host}/api/comprobantes/${comprobanteId}`;

    res.status(201).json({
      status: 'success',
      id: comprobanteId,
      url: permanentUrl,
      publicUrl: permanentUrl,
      filename: safeFilename
    });
  } catch (error) {
    console.error('Error al guardar comprobante en PostgreSQL:', error);
    res.status(500).json({ error: 'Error al guardar el comprobante en la base de datos.' });
  }
});

// Servir comprobante de pago de forma permanente directamente desde PostgreSQL
app.get('/api/comprobantes/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'ID de comprobante inválido.' });
  }

  try {
    const result = await pool.query(
      'SELECT nombre_archivo, mime_type, datos_base64 FROM comprobantes WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).send('Comprobante no encontrado.');
    }

    const { nombre_archivo, mime_type, datos_base64 } = result.rows[0];
    const buffer = Buffer.from(datos_base64, 'base64');

    res.setHeader('Content-Type', mime_type || 'image/jpeg');
    res.setHeader('Content-Disposition', `inline; filename="${(nombre_archivo || `comprobante-${id}.jpg`).replace(/"/g, '')}"`);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(buffer);
  } catch (error) {
    console.error('Error al consultar comprobante:', error);
    res.status(500).send('Error al cargar el comprobante.');
  }
});

// ==============================================================================
// 5. NOTIFICACIONES PUSH WEB (VAPID + SERVICE WORKER)
// ==============================================================================

async function sendPushToSubscriptions(rows, payload) {
  if (!rows || rows.length === 0) return { sent: 0, failed: 0 };
  let sent = 0;
  let failed = 0;

  await Promise.all(
    rows.map(async (sub) => {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth,
        },
      };
      try {
        await webpush.sendNotification(pushSubscription, JSON.stringify(payload));
        sent++;
      } catch (err) {
        failed++;
        // Eliminar suscripciones expiradas o revocadas por el usuario
        if (err.statusCode === 404 || err.statusCode === 410) {
          await pool
            .query('DELETE FROM push_subscriptions WHERE endpoint = $1', [sub.endpoint])
            .catch(() => {});
        } else {
          console.warn('Error enviando notificación push:', err.statusCode || err.message);
        }
      }
    })
  );

  return { sent, failed };
}

async function notifyAdminsNewBooking({
  citaId,
  clientName,
  serviceName,
  fechaCita,
  horaCita,
  codigoReserva,
}) {
  try {
    const subs = await pool.query(`
      SELECT DISTINCT ps.endpoint, ps.p256dh, ps.auth
      FROM push_subscriptions ps
      LEFT JOIN usuarios u ON ps.usuario_id = u.id
      WHERE ps.rol IN ('admin', 'terapeuta')
         OR u.rol IN ('admin', 'terapeuta')
         OR LOWER(u.email) = 'spaholistico31@gmail.com'
    `);

    if (subs.rows.length === 0) return;

    const fechaTexto = fechaCita ? String(fechaCita).split('T')[0] : '';
    const horaTexto = formatTimeSlot12h(horaCita);

    await sendPushToSubscriptions(subs.rows, {
      title: `📅 Nueva Reserva ${codigoReserva || ''}`.trim(),
      body: `${clientName || 'Un paciente'} reservó ${serviceName || 'un servicio'} para el ${fechaTexto} a las ${horaTexto}.`,
      icon: '/logo.jpg',
      badge: '/logo.jpg',
      tag: `nueva-cita-${citaId}`,
      url: '/',
    });
  } catch (err) {
    console.warn('No se pudo notificar a administradores:', err.message);
  }
}

async function notifyClientBookingConfirmed(citaId) {
  try {
    const citaRes = await pool.query(
      `SELECT c.*, s.nombre AS servicio_nombre, u.nombre AS cliente_nombre
       FROM citas c
       LEFT JOIN servicios s ON c.servicio_id = s.id
       LEFT JOIN usuarios u ON c.usuario_id = u.id
       WHERE c.id = $1`,
      [citaId]
    );

    if (citaRes.rows.length === 0) return;
    const cita = citaRes.rows[0];
    if (!cita.usuario_id) return;

    const subs = await pool.query(
      'SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE usuario_id = $1',
      [cita.usuario_id]
    );

    if (subs.rows.length === 0) return;

    let fechaTexto = '';
    if (cita.fecha_cita) {
      if (typeof cita.fecha_cita === 'string') {
        fechaTexto = cita.fecha_cita.split('T')[0];
      } else {
        const d = new Date(cita.fecha_cita);
        fechaTexto = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      }
    }

    const horaTexto = formatTimeSlot12h(cita.hora_cita);
    const serviceName = cita.servicio_nombre || 'tu tratamiento';

    await sendPushToSubscriptions(subs.rows, {
      title: '✅ ¡Tu reserva fue confirmada!',
      body: `La Lic. Mirian Martínez aceptó tu cita de ${serviceName} para el ${fechaTexto} a las ${horaTexto}. ¡Te esperamos en Mi Spa Holístico!`,
      icon: '/logo.jpg',
      badge: '/logo.jpg',
      tag: `cita-confirmada-${cita.id}`,
      url: '/',
    });
  } catch (err) {
    console.warn('No se pudo notificar al cliente:', err.message);
  }
}

// Obtener clave pública VAPID para suscripción del navegador
app.get('/api/push/vapid-public-key', (req, res) => {
  res.json({
    status: 'success',
    publicKey: VAPID_PUBLIC_KEY,
  });
});

// Guardar o actualizar la suscripción Push de un usuario/administrador
app.post('/api/push/subscribe', async (req, res) => {
  const { usuario_id, email, rol = 'cliente', subscription } = req.body;

  if (!subscription || !subscription.endpoint || !subscription.keys?.p256dh || !subscription.keys?.auth) {
    return res.status(400).json({ error: 'Suscripción push inválida o incompleta.' });
  }

  try {
    let resolvedUserId = null;
    let resolvedRol = rol || 'cliente';

    if (usuario_id && !isNaN(parseInt(usuario_id, 10))) {
      const uRes = await pool.query('SELECT id, rol FROM usuarios WHERE id = $1', [parseInt(usuario_id, 10)]);
      if (uRes.rows.length > 0) {
        resolvedUserId = uRes.rows[0].id;
        resolvedRol = uRes.rows[0].rol || resolvedRol;
      }
    }

    if (!resolvedUserId && email) {
      const uRes = await pool.query('SELECT id, rol FROM usuarios WHERE LOWER(email) = LOWER($1)', [email.trim()]);
      if (uRes.rows.length > 0) {
        resolvedUserId = uRes.rows[0].id;
        resolvedRol = uRes.rows[0].rol || resolvedRol;
      }
    }

    await pool.query(
      `INSERT INTO push_subscriptions (usuario_id, rol, endpoint, p256dh, auth)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (endpoint) DO UPDATE
       SET usuario_id = EXCLUDED.usuario_id,
           rol = EXCLUDED.rol,
           p256dh = EXCLUDED.p256dh,
           auth = EXCLUDED.auth`,
      [resolvedUserId, resolvedRol, subscription.endpoint, subscription.keys.p256dh, subscription.keys.auth]
    );

    res.status(201).json({
      status: 'success',
      message: 'Notificaciones push activadas correctamente.',
    });
  } catch (error) {
    console.error('Error al guardar suscripción push:', error);
    res.status(500).json({ error: 'Error al registrar suscripción push.' });
  }
});

// Eliminar suscripción Push (cuando el usuario desactiva notificaciones)
app.post('/api/push/unsubscribe', async (req, res) => {
  const { endpoint } = req.body;
  if (!endpoint) {
    return res.status(400).json({ error: 'Endpoint requerido.' });
  }

  try {
    await pool.query('DELETE FROM push_subscriptions WHERE endpoint = $1', [endpoint]);
    res.json({ status: 'success', message: 'Notificaciones push desactivadas.' });
  } catch (error) {
    console.error('Error al eliminar suscripción push:', error);
    res.status(500).json({ error: 'Error al desactivar suscripción push.' });
  }
});

// ==============================================================================
// INICIAR SERVIDOR
// ==============================================================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Servidor API Mi Spa Holístico corriendo en el puerto ${PORT}`);
});
