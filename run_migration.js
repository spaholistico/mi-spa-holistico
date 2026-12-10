import fs from 'fs';
import bcrypt from 'bcryptjs';
import pool from './db.js';

async function runMigration() {
  console.log('--- INICIANDO MIGRACIÓN DE BASE DE DATOS ---');

  try {
    // 1. Ejecutar las alteraciones de tablas
    const sql = fs.readFileSync('./database_migration.sql', 'utf8');
    await pool.query(sql);
    console.log('✓ Columnas y tablas actualizadas con éxito.');

    // 2. Asegurar único usuario Admin: spaholistico31@gmail.com
    const salt = await bcrypt.genSalt(10);
    const adminHash = await bcrypt.hash('spaholistico123$1.', salt);

    const adminCheck = await pool.query('SELECT id FROM usuarios WHERE email = $1', ['spaholistico31@gmail.com']);
    if (adminCheck.rows.length === 0) {
      await pool.query(
        'INSERT INTO usuarios (nombre, email, clave_encriptada, telefono, rol) VALUES ($1, $2, $3, $4, $5)',
        ['Admin Spa Holístico', 'spaholistico31@gmail.com', adminHash, '04125199036', 'admin']
      );
      console.log('✓ Usuario Admin creado: spaholistico31@gmail.com / spaholistico123$1.');
    } else {
      await pool.query(
        'UPDATE usuarios SET rol = $1, clave_encriptada = $2 WHERE email = $3',
        ['admin', adminHash, 'spaholistico31@gmail.com']
      );
      console.log('✓ Usuario Admin actualizado con rol admin y clave configurada.');
    }

    // Todos los demás usuarios quedan como 'cliente'
    await pool.query("UPDATE usuarios SET rol = 'cliente' WHERE email <> 'spaholistico31@gmail.com'");
    console.log("✓ Todos los demás usuarios asignados con rol 'cliente'.");

    // 3. Insertar / Actualizar Productos en la base de datos
    const initialProducts = [
      {
        nombre: 'Tratamiento de Enzimas Recombinantes 3 en 1',
        categoria: 'Cuidado Corporal',
        badge: 'Reductor & Firmeza',
        precio: 10.0,
        presentacion: 'Frasco ámbar 100 ml',
        descripcion_corta: 'Tratamiento no invasivo para control del apetito, reducción de medidas, disminución de grasa localizada y mejora de la celulitis.',
        descripcion: 'Fórmula recombinante homeopática de alta precisión diseñada para el tratamiento coadyuvante de la obesidad, control de apetito y disolución de grasa localizada. Actúa de forma no invasiva con resultados precisos y localizados, mejorando la celulitis y suavizando cicatrices o fibrosis con triple beneficio: hidratación, firmeza y suavidad.',
        ingredientes: 'Cada 100ml contiene: Lypasa D30, D200; Collagenasa D30; Hyaluronidase D4. Elaborado por MundoHomeopatic C.A.',
        beneficios: 'Disminución eficaz de grasa localizada\nCoadyuvante en tratamiento de obesidad y control del apetito\nMejora visible de la celulitis\nTriple acción dérmica: Hidratación, Firmeza y Suavidad',
        modo_uso: 'Aplicar en las zonas corporales con grasa localizada o celulitis mediante masaje suave circular.',
        imagen_url: '/enzimas-recombinantes.jpg',
        en_stock: true
      },
      {
        nombre: 'Sueroterapia NAD+ con Asesoría Nutricional',
        categoria: 'Nutrición',
        badge: 'Vitalidad & Detox',
        precio: 15.0,
        presentacion: 'Aplicación de Suero NAD+ + Asesoría Nutricional',
        descripcion_corta: 'Terapia celular antioxidante con Nicotinamida Adenina Dinucleótido (NAD+) combinada con asesoría nutricional integrativa.',
        descripcion: 'Tratamiento de medicina biológica y revitalización celular con NAD+ complementado con sesión de asesoría nutricional personalizada. Recarga tu energía a nivel mitocondrial, desintoxica profundamente el organismo y optimiza el rendimiento mental.',
        ingredientes: 'Fórmula homeopática estéril NAD+ (Nicotinamida Adenina Dinucleótido) elaborada por BIO-HOMEOS Salud Vital Venezuela.',
        beneficios: 'Potente antioxidante y eliminación de radicales libres\nRefuerzo integral del sistema inmunológico\nAumento significativo de energía\nDetoxificación profunda del organismo',
        modo_uso: 'Aplicación realizada por la Enfermera Terapeuta Miriam Martínez en cabina estéril.',
        imagen_url: '/sueroterapia-nad.jpg',
        en_stock: true
      },
      {
        nombre: 'Terapia Neural Procaplus 2% con Masaje Terapéutico',
        categoria: 'Cuidado Corporal',
        badge: 'Columna & Muscular',
        precio: 15.0,
        presentacion: 'Sesión Terapia Neural + Masaje Descontracturante',
        descripcion_corta: 'Tratamiento integrativo con Procaplus 2% combinado con terapia de masajes para patologías de la columna vertebral y alivio muscular.',
        descripcion: 'Medicina biorreguladora que se conecta con el sistema nervioso para restaurar el equilibrio bioeléctrico del cuerpo y sanar desde la raíz. Indicada para patologías de la columna vertebral y contracturas musculares crónicas.',
        ingredientes: 'Procaplus al 2% Bio-Homeos C.A., solución neural biocompatible.',
        beneficios: 'Alivio rápido de contracturas y lumbalgias\nRestauración del equilibrio bioeléctrico\nDesinflamación profunda\nMayor amplitud articular y movilidad',
        modo_uso: 'Sesión guiada por la Lic. Mirian Martínez en consultorio.',
        imagen_url: '/terapia-neural-procaplus.jpg',
        en_stock: true
      },
      {
        nombre: 'Aceite Esencial Botánico Relajante Puro',
        categoria: 'Aromaterapia',
        badge: 'Bestseller',
        precio: 18.0,
        presentacion: 'Gotero ámbar 30 ml',
        descripcion_corta: 'Mezcla sinérgica de lavanda francesa, manzanilla romana y bergamota.',
        descripcion: 'Óleo aromático terapéutico formulado con aceites botánicos 100% puros prensados en frío.',
        ingredientes: 'Lavandula angustifolia, Anthemis nobilis, Citrus aurantium bergamia, aceite base de jojoba dorada.',
        beneficios: 'Inducción de descanso profundo\nDisminución de cortisol y tensión\nNutrición dérmica sedosa',
        modo_uso: 'Aplicar de 3 a 5 gotas en sienes, nuca y plexo solar, o añadir 8 gotas en difusor ultrasónico.',
        imagen_url: 'https://images.unsplash.com/photo-1608248597359-269c279c7482?auto=format&fit=crop&w=800&q=80',
        en_stock: true
      },
      {
        nombre: 'Set Gua Sha & Rodillo Facial de Cuarzo Rosa',
        categoria: 'Herramientas',
        badge: 'Top Holístico',
        precio: 24.0,
        presentacion: 'Caja con estuche protector',
        descripcion_corta: 'Herramientas de cuarzo rosa natural brasileño para drenaje linfático.',
        descripcion: 'Instrumentos tallados a mano en piedra semipreciosa de cuarzo rosa 100% auténtico.',
        ingredientes: 'Cuarzo rosa natural de grado gemológico con herrajes reforzados silenciosos.',
        beneficios: 'Estimulación del drenaje linfático facial\nDisminución de bolsas perioculares\nEfecto lifting y definición mandibular',
        modo_uso: 'Utilizar diariamente sobre el rostro limpio con movimientos ascendentes.',
        imagen_url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80',
        en_stock: true
      }
    ];

    for (const prod of initialProducts) {
      const exists = await pool.query('SELECT id FROM productos WHERE nombre = $1', [prod.nombre]);
      if (exists.rows.length === 0) {
        await pool.query(
          `INSERT INTO productos 
           (nombre, categoria, badge, precio, presentacion, descripcion_corta, descripcion, ingredientes, beneficios, modo_uso, imagen_url, en_stock)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            prod.nombre,
            prod.categoria,
            prod.badge,
            prod.precio,
            prod.presentacion,
            prod.descripcion_corta,
            prod.descripcion,
            prod.ingredientes,
            prod.beneficios,
            prod.modo_uso,
            prod.imagen_url,
            prod.en_stock
          ]
        );
        console.log(`✓ Producto insertado: ${prod.nombre}`);
      } else {
        await pool.query(
          `UPDATE productos SET 
           categoria = $1, badge = $2, precio = $3, presentacion = $4, descripcion_corta = $5,
           descripcion = $6, ingredientes = $7, beneficios = $8, modo_uso = $9, imagen_url = $10, en_stock = $11
           WHERE id = $12`,
          [
            prod.categoria,
            prod.badge,
            prod.precio,
            prod.presentacion,
            prod.descripcion_corta,
            prod.descripcion,
            prod.ingredientes,
            prod.beneficios,
            prod.modo_uso,
            prod.imagen_url,
            prod.en_stock,
            exists.rows[0].id
          ]
        );
        console.log(`✓ Producto actualizado: ${prod.nombre}`);
      }
    }

    // 4. Insertar / Actualizar Servicios en la base de datos
    const initialServices = [
      {
        nombre: 'Curación Especializada de Heridas (Lic. Mirian Martínez)',
        categoria_area: 'Área Terapias Especializadas & Bienestar',
        badge: 'Clínico Especializado',
        precio: 10.0,
        abono: 5.0,
        duracion_minutos: 45,
        descripcion: 'Curación y cuidado profesional de lesiones por profesional capacitado.',
        consiste_en: 'Atención integral por Licenciada en Enfermería especialista en curación de pie diabético, úlceras por decúbito y vasculares, quemaduras de diversos grados, heridas operatorias y asesoría en patologías crónicas.',
        beneficios: 'Regeneración tisular acelerada, prevención de sobreinfecciones, técnica aséptica hospitalaria de máxima bioseguridad y alivio inmediato.',
        ideal_para: 'Pacientes con pie diabético, úlceras venosas o arteriales, heridas quirúrgicas complejas o quemaduras.',
        imagen_url: '/curaciones-especializadas.jpg',
        activo: true
      },
      {
        nombre: 'Ventosaterapia Clínica & Descompresión Miofascial',
        categoria_area: 'Área Terapias Especializadas & Bienestar',
        badge: 'Descompresión Tisular',
        precio: 30.0,
        abono: 15.0,
        duracion_minutos: 60,
        descripcion: 'Terapia con ventosas de grado clínico para liberación miofascial y circulación sanguínea profunda.',
        consiste_en: 'Aplicación estéril de copas de succión graduada en puntos motores musculares y meridianos para descompresión tisular, oxigenación celular y drenaje de toxinas acumuladas.',
        beneficios: 'Liberación rápida de contracturas profundas, mejora del flujo sanguíneo, eliminación de adherencias y relajación del sistema neuromuscular.',
        ideal_para: 'Dolores musculares de espalda, sobrecargas deportivas, lumbalgias y contracturas crónicas.',
        imagen_url: '/ventosaterapia-cupping.jpg',
        activo: true
      },
      {
        nombre: 'Masajes Relajantes con Piedras Calientes',
        categoria_area: 'Área Masajes & Corporal',
        badge: 'Protocolo Geotermal',
        precio: 45.0,
        abono: 22.5,
        duracion_minutos: 60,
        descripcion: 'Protocolo geotermal con piedras volcánicas basálticas y aceites botánicos.',
        consiste_en: 'Protocolo geotermal con piedras volcánicas y aceites esenciales de lavanda silvestre y almendras dulces.',
        beneficios: 'Alivio de contracturas, descanso profundo y equilibrio del sistema nervioso autónomo.',
        ideal_para: 'Estrés crónico, insomnio y sobrecarga física acumulada.',
        imagen_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80',
        activo: true
      },
      {
        nombre: 'Masajes Descontracturantes',
        categoria_area: 'Área Masajes & Corporal',
        badge: 'Terapéutico Profundo',
        precio: 40.0,
        abono: 20.0,
        duracion_minutos: 50,
        descripcion: 'Terapia manual intensiva de liberación miofascial focalizada.',
        consiste_en: 'Técnicas manuales profundas de presión controlada sobre puntos gatillo y zonas de tensión muscular.',
        beneficios: 'Desactivación de puntos dolorosos, relajación de la fascia y recuperación de la movilidad.',
        ideal_para: 'Personas con dolor cervical, dorsal, lumbar o tensión por posturas laborales.',
        imagen_url: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80',
        activo: true
      },
      {
        nombre: 'Drenaje Linfático Manual & Moldeado',
        categoria_area: 'Área Masajes & Corporal',
        badge: 'Moldeado & Detox',
        precio: 50.0,
        abono: 25.0,
        duracion_minutos: 60,
        descripcion: 'Estimulación linfática rítmica para eliminación de toxinas y retención de líquidos.',
        consiste_en: 'Movimientos suaves y bombeos rítmicos que impulsan la linfa hacia los ganglios de drenaje.',
        beneficios: 'Reducción de edema, eliminación de toxinas y sensación inmediata de ligereza.',
        ideal_para: 'Retención de líquidos, piernas cansadas, pre y postoperatorio de cirugía estética.',
        imagen_url: 'https://images.unsplash.com/photo-1519824145371-296894a0dc91?auto=format&fit=crop&w=800&q=80',
        activo: true
      },
      {
        nombre: 'Limpieza Facial Profunda con Hidrodermoabrasión',
        categoria_area: 'Área Cuidado Facial & Estética',
        badge: 'Dermoestética Avanzada',
        precio: 40.0,
        abono: 20.0,
        duracion_minutos: 60,
        descripcion: 'Protocolo de higiene cutánea profunda con succión hidrodermoabrasiva.',
        consiste_en: 'Doble limpieza botánica, exfoliación ultrasónica, extracción aséptica e infusión de sérums hidratantes.',
        beneficios: 'Poros descongestionados, textura aterciopelada y luminosidad instantánea.',
        ideal_para: 'Pieles asfícticas, puntos negros, poros dilatados o preparación para otros rituales.',
        imagen_url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
        activo: true
      },
      {
        nombre: 'Peeling Químico Renovador & Vitamina C',
        categoria_area: 'Área Cuidado Facial & Estética',
        badge: 'Renovación Cutánea',
        precio: 50.0,
        abono: 25.0,
        duracion_minutos: 45,
        descripcion: 'Exfoliación química controlada con alfahidroxiácidos y cóctel de vitamina C.',
        consiste_en: 'Aplicación de complejos de ácidos glicólico/mandélico y mascarilla neutralizante oclusiva.',
        beneficios: 'Atenuación de manchas e hiperpigmentación, estímulo de síntesis de colágeno y piel radiante.',
        ideal_para: 'Manchas solares, marcas posacné, piel opaca y fotoenvejecimiento.',
        imagen_url: 'https://images.unsplash.com/photo-1512290900672-1f415f3ec561?auto=format&fit=crop&w=800&q=80',
        activo: true
      },
      {
        nombre: 'Radiofrecuencia Facial & Rejuvenecimiento',
        categoria_area: 'Área Cuidado Facial & Estética',
        badge: 'Efecto Lifting',
        precio: 55.0,
        abono: 27.5,
        duracion_minutos: 50,
        descripcion: 'Diatermia capacitiva que estimula la formación de nuevo colágeno dérmico.',
        consiste_en: 'Ondas electromagnéticas atérmicas que calientan de forma controlada el tejido conectivo profundo.',
        beneficios: 'Firmeza dérmica visible, retracción del óvalo facial y disminución de líneas finas.',
        ideal_para: 'Flacidez facial, pérdida de definición mandibular y primeras arrugas de expresión.',
        imagen_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
        activo: true
      }
    ];

    for (const serv of initialServices) {
      const exists = await pool.query('SELECT id FROM servicios WHERE nombre = $1', [serv.nombre]);
      if (exists.rows.length === 0) {
        await pool.query(
          `INSERT INTO servicios 
           (nombre, categoria_area, badge, precio, abono, duracion_minutos, descripcion, consiste_en, beneficios, ideal_para, imagen_url, activo)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            serv.nombre,
            serv.categoria_area,
            serv.badge,
            serv.precio,
            serv.abono,
            serv.duracion_minutos,
            serv.descripcion,
            serv.consiste_en,
            serv.beneficios,
            serv.ideal_para,
            serv.imagen_url,
            serv.activo
          ]
        );
        console.log(`✓ Servicio insertado: ${serv.nombre}`);
      } else {
        await pool.query(
          `UPDATE servicios SET 
           categoria_area = $1, badge = $2, precio = $3, abono = $4, duracion_minutos = $5,
           descripcion = $6, consiste_en = $7, beneficios = $8, ideal_para = $9, imagen_url = $10, activo = $11
           WHERE id = $12`,
          [
            serv.categoria_area,
            serv.badge,
            serv.precio,
            serv.abono,
            serv.duracion_minutos,
            serv.descripcion,
            serv.consiste_en,
            serv.beneficios,
            serv.ideal_para,
            serv.imagen_url,
            serv.activo,
            exists.rows[0].id
          ]
        );
        console.log(`✓ Servicio actualizado: ${serv.nombre}`);
      }
    }

    console.log('--- MIGRACIÓN COMPLETADA CON ÉXITO ---');
  } catch (error) {
    console.error('Error durante la migración:', error);
  } finally {
    await pool.end();
  }
}

runMigration();
