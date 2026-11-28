/**
 * @fileoverview Servidor HTTP y API REST de Cosecha Ruta.
 * Expone los recursos de zonas, cultivos, alertas viales y eventos de cosecha,
 * gestiona la autenticación por token para administradores, persiste los cambios
 * en un archivo JSON y sirve la interfaz React compilada.
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');

const aplicacion = express();
aplicacion.use(express.json());

/** Ruta al directorio donde Vite genera la interfaz React compilada. */
const CARPETA_DIST = path.join(__dirname, 'client', 'dist');
// En Vercel el CDN sirve directamente los archivos estáticos compilados en client/dist.
if (!process.env.VERCEL) {
  aplicacion.use(express.static(CARPETA_DIST));
}

/* ===== Datos iniciales en memoria ===== */

/**
 * Catálogo de zonas productivas de la región Valdesia (solo lectura).
 * @type {Array<{id: number, nombre: string, cultivos: string, comunidades: string, acceso: string}>}
 */
const zonas = [
  { id: 1, nombre: 'San Cristóbal', cultivos: 'Café Valdesia, aguacate Semil-34 y cebolla', comunidades: 'Los Cacaos, Cambita Garabitos y Palenque', acceso: 'Los Cacaos requiere vehículo 4x4' },
  { id: 2, nombre: 'Peravia (Baní)', cultivos: 'Mango (Banilejo, Keitt, Mingolo) y cebolla', comunidades: 'Villa Sombrera, Paya y Matanzas', acceso: 'Cualquier vehículo' },
  { id: 3, nombre: 'San José de Ocoa', cultivos: 'Café, aguacate y vegetales de invernadero', comunidades: 'Rancho Arriba y Sabana Larga', acceso: 'Zona de montaña, camino con curvas' }
];

/** Lista inicial de cultivos registrados por zona y altitud. */
const cultivos = [
  { id: 1, nombre: 'Café Valdesia (D.O.P.)', variedades: 'Typica, Caturra, Bourbón', comunidades: 'Los Cacaos, Cambita Garabitos, Rancho Arriba', altitud: '600 a 1,300 msnm', zonaId: 1 },
  { id: 2, nombre: 'Aguacate', variedades: 'Semil-34, Hass, Pollock', comunidades: 'Cambita Garabitos, San José de Ocoa', altitud: '400 a 1,000 msnm', zonaId: 1 },
  { id: 3, nombre: 'Mango', variedades: 'Banilejo, Keitt, Mingolo', comunidades: 'Villa Sombrera, Paya, Matanzas', altitud: '0 a 200 msnm', zonaId: 2 },
  { id: 4, nombre: 'Vegetales de invernadero', variedades: 'Pimientos, tomates, pepinos', comunidades: 'Sabana Larga, Rancho Arriba', altitud: '700 a 1,200 msnm', zonaId: 3 },
  { id: 5, nombre: 'Cebolla', variedades: 'Roja y amarilla', comunidades: 'Palenque, Valle de Baní', altitud: 'Zonas bajas y costeras', zonaId: 2 }
];

/** Lista inicial de alertas sobre el estado de las carreteras de la región. */
const alertas = [
  { id: 1, via: 'La Vuelta de la Paloma y Las Mayitas', estado: 'critico', detalle: 'Puntos críticos por desprendimiento de rocas y caída de capa asfáltica durante lluvias intensas.', zonaId: 3 },
  { id: 2, via: 'Baní - Cruce de Ocoa (Carretera Sánchez)', estado: 'precaucion', detalle: 'Deslizamientos en laderas cercanas y cruce de cañadas que arrastran lodo y escombros a la vía.', zonaId: 2 },
  { id: 3, via: 'Cambita Garabitos - Mucha Agua - El Cacao', estado: 'precaucion', detalle: 'Alta frecuencia de derrumbes de tierra y rocas. Se recomienda solo vehículo 4x4.', zonaId: 1 }
];

/** Lista inicial de eventos y temporadas de cosecha. */
const eventos = [
  { id: 1, titulo: 'El rito del café', lugar: 'Los Cacaos y Cambita Garabitos, San Cristóbal', zonaId: 1, mesInicio: 10, mesFin: 3, descripcion: 'Temporada alta de recolección del café Valdesia. Las cooperativas locales reciben visitantes para tours fotográficos y jornadas de recolección manual.' },
  { id: 2, titulo: 'Expo Mango', lugar: 'Baní, Peravia', zonaId: 2, mesInicio: 6, mesFin: 7, descripcion: 'La fiebre del mango: Baní se convierte en el epicentro de la cosecha, con la Expo Mango como fiesta central del pueblo.' },
  { id: 3, titulo: 'Pico del aguacate', lugar: 'Cambita Garabitos, San Cristóbal', zonaId: 1, mesInicio: 9, mesFin: 1, descripcion: 'El aguacate Semil-34 domina el mercado nacional y de exportación en estos meses, con la comunidad volcada a su recolección.' },
  { id: 4, titulo: 'Cosecha continua de invernadero', lugar: 'Sabana Larga y Rancho Arriba, San José de Ocoa', zonaId: 3, mesInicio: 1, mesFin: 12, descripcion: 'Gracias a los invernaderos, la cosecha de pimientos y tomates no para, con más exportación entre noviembre y abril.' }
];

/* ===== Persistencia en PostgreSQL (Neon) o archivo JSON local ===== */

/** Indica si hay una cadena de conexión PostgreSQL configurada en el entorno. */
const usaBaseDeDatos = () => Boolean(process.env.DATABASE_URL);

let _sql = null;
let _promesaEsquema = null;

/**
 * Inicializa de forma diferida el cliente SQL de Neon Postgres.
 * @returns {import('@neondatabase/serverless').NeonQueryFunction<false, false>}
 */
function getSql() {
  if (!_sql) {
    const { neon } = require('@neondatabase/serverless');
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

/**
 * Crea las tablas necesarias en PostgreSQL si no existen y siembra los datos iniciales una sola vez.
 * @returns {Promise<void>}
 */
async function asegurarEsquema() {
  if (!_promesaEsquema) {
    _promesaEsquema = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS meta_app (
          clave TEXT PRIMARY KEY,
          valor TEXT NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cultivos (
          id SERIAL PRIMARY KEY,
          nombre TEXT NOT NULL,
          variedades TEXT NOT NULL,
          comunidades TEXT NOT NULL,
          altitud TEXT NOT NULL,
          zona_id INTEGER NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS alertas (
          id SERIAL PRIMARY KEY,
          via TEXT NOT NULL,
          estado TEXT NOT NULL,
          detalle TEXT NOT NULL,
          zona_id INTEGER NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS eventos (
          id SERIAL PRIMARY KEY,
          titulo TEXT NOT NULL,
          lugar TEXT NOT NULL,
          descripcion TEXT NOT NULL,
          zona_id INTEGER NOT NULL,
          mes_inicio INTEGER NOT NULL,
          mes_fin INTEGER NOT NULL
        )
      `;

      const yaInicializado = await sql`SELECT valor FROM meta_app WHERE clave = 'inicializado'`;
      if (yaInicializado.length === 0) {
        const [{ total: totalCultivos }] = await sql`SELECT COUNT(*)::int AS total FROM cultivos`;
        if (totalCultivos === 0) {
          for (const cultivo of cultivos) {
            await sql`
              INSERT INTO cultivos (nombre, variedades, comunidades, altitud, zona_id)
              VALUES (${cultivo.nombre}, ${cultivo.variedades}, ${cultivo.comunidades}, ${cultivo.altitud}, ${cultivo.zonaId})
            `;
          }
        }
        const [{ total: totalAlertas }] = await sql`SELECT COUNT(*)::int AS total FROM alertas`;
        if (totalAlertas === 0) {
          for (const alerta of alertas) {
            await sql`
              INSERT INTO alertas (via, estado, detalle, zona_id)
              VALUES (${alerta.via}, ${alerta.estado}, ${alerta.detalle}, ${alerta.zonaId})
            `;
          }
        }
        const [{ total: totalEventos }] = await sql`SELECT COUNT(*)::int AS total FROM eventos`;
        if (totalEventos === 0) {
          for (const evento of eventos) {
            await sql`
              INSERT INTO eventos (titulo, lugar, descripcion, zona_id, mes_inicio, mes_fin)
              VALUES (${evento.titulo}, ${evento.lugar}, ${evento.descripcion}, ${evento.zonaId}, ${evento.mesInicio}, ${evento.mesFin})
            `;
          }
        }
        await sql`
          INSERT INTO meta_app (clave, valor)
          VALUES ('inicializado', 'true')
          ON CONFLICT (clave) DO NOTHING
        `;
      }
    })().catch(error => {
      _promesaEsquema = null;
      throw error;
    });
  }
  return _promesaEsquema;
}

/** Ruta del archivo JSON donde se guardan cultivos, eventos y alertas en modo archivo local. */
const ARCHIVO_BD = process.env.DB_FILE || (
  process.env.VERCEL
    ? path.join(os.tmpdir(), 'cosecha-ruta-db.json')
    : path.join(__dirname, 'data', 'db.json')
);

/** Colecciones editables que se sincronizan con el archivo JSON; las zonas son de solo lectura. */
const persistentes = { cultivos, eventos, alertas };

/**
 * Carga las colecciones persistentes desde `ARCHIVO_BD`.
 * Si el archivo no existe o está corrupto, lo crea con los datos iniciales en memoria.
 */
function cargarDatos() {
  try {
    const guardado = JSON.parse(fs.readFileSync(ARCHIVO_BD, 'utf8'));
    for (const [claveRecurso, lista] of Object.entries(persistentes)) {
      if (Array.isArray(guardado[claveRecurso])) {
        lista.splice(0, lista.length, ...guardado[claveRecurso]);
      }
    }
  } catch {
    // Primera ejecución o archivo dañado: se inicializa el archivo con los datos por defecto.
    guardarDatos();
  }
}

/**
 * Guarda el estado actual de `persistentes` en `ARCHIVO_BD` con formato legible.
 * Crea el directorio padre automáticamente si no existe.
 */
function guardarDatos() {
  try {
    fs.mkdirSync(path.dirname(ARCHIVO_BD), { recursive: true });
    fs.writeFileSync(ARCHIVO_BD, JSON.stringify(persistentes, null, 2));
  } catch (error) {
    console.error('No se pudo guardar la base de datos:', error.message);
  }
}

if (!usaBaseDeDatos()) {
  cargarDatos();
}

/* ===== Validación y saneamiento de entradas ===== */

/** Reglas de validación por tipo de campo. */
const tipos = {
  texto: valor => typeof valor === 'string' && valor.trim().length >= 2 && valor.length <= 300,
  mes: valor => Number.isInteger(valor) && valor >= 1 && valor <= 12,
  estado: valor => ['critico', 'precaucion', 'abierto'].includes(valor),
  zona: valor => Number.isInteger(valor) && zonas.some(zona => zona.id === valor)
};

/** Mensajes de error asociados a cada regla de validación. */
const mensajes = {
  texto: 'debe ser texto de 2 a 300 caracteres',
  mes: 'debe ser un entero entre 1 y 12',
  estado: 'debe ser critico, precaucion o abierto',
  zona: 'debe ser el id de una zona existente'
};

/**
 * Valida un objeto JSON contra el esquema de campos de un recurso.
 * @param {Record<string, string>} esquema Mapa de nombre de campo a tipo de validación.
 * @param {unknown} cuerpo Cuerpo recibido en la solicitud HTTP.
 * @param {boolean} parcial Si es `true` (PATCH), solo valida los campos presentes y exige al menos uno.
 * @returns {string[]} Lista de errores encontrados (vacía si los datos son válidos).
 */
function validar(esquema, cuerpo, parcial) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) return ['El cuerpo debe ser un objeto JSON'];
  const errores = [];
  let presentes = 0;
  for (const [campo, tipo] of Object.entries(esquema)) {
    if (cuerpo[campo] === undefined) {
      if (!parcial) errores.push(`${campo} es obligatorio`);
      continue;
    }
    presentes++;
    if (!tipos[tipo](cuerpo[campo])) errores.push(`${campo} ${mensajes[tipo]}`);
  }
  if (parcial && presentes === 0) errores.push('Envía al menos un campo para actualizar');
  return errores;
}

/**
 * Extrae únicamente los campos definidos en el esquema y recorta espacios de las cadenas de texto.
 * @param {Record<string, string>} esquema Mapa de campos permitidos para el recurso.
 * @param {Record<string, unknown>} cuerpo Objeto con los valores enviados por el cliente.
 * @returns {Record<string, unknown>} Objeto limpio listo para guardar.
 */
const limpiar = (esquema, cuerpo) =>
  Object.fromEntries(
    Object.keys(esquema)
      .filter(campo => cuerpo[campo] !== undefined)
      .map(campo => [campo, typeof cuerpo[campo] === 'string' ? cuerpo[campo].trim() : cuerpo[campo]])
  );

/* ===== Sesión de administrador (el visitante solo puede consultar) ===== */

const USUARIO_ADMIN = process.env.ADMIN_USER || 'admin';
const CLAVE_ADMIN = process.env.ADMIN_PASS || 'valdesia2026';

/** Secreto para firmar tokens Bearer sin estado mediante HMAC-SHA256 (compatible con Vercel serverless). */
const SECRETO_TOKEN = process.env.TOKEN_SECRET || crypto
  .createHash('sha256')
  .update(`${USUARIO_ADMIN}:${CLAVE_ADMIN}:cosecha-ruta`)
  .digest('hex');

/** Vigencia de cada token de administrador (24 horas en milisegundos). */
const DURACION_TOKEN_MS = 1000 * 60 * 60 * 24;

/**
 * Genera un token Bearer firmado con HMAC-SHA256 que incluye rol, expiración y un nonce aleatorio.
 * @returns {string} Token con formato `<cargaBase64Url>.<firmaHex>`.
 */
function crearTokenSesion() {
  const carga = Buffer.from(JSON.stringify({
    rol: 'admin',
    exp: Date.now() + DURACION_TOKEN_MS,
    nonce: crypto.randomBytes(8).toString('hex')
  })).toString('base64url');
  const firma = crypto.createHmac('sha256', SECRETO_TOKEN).update(carga).digest('hex');
  return `${carga}.${firma}`;
}

/**
 * Verifica la firma HMAC en tiempo constante, el rol y la fecha de expiración de un token Bearer.
 * @param {string} token Token recibido en la cabecera `Authorization`.
 * @returns {boolean} `true` si el token es auténtico y no ha expirado.
 */
function esTokenValido(token) {
  if (!token || typeof token !== 'string') return false;
  const partes = token.split('.');
  if (partes.length !== 2) return false;
  const [carga, firmaRecibida] = partes;
  const firmaEsperada = crypto.createHmac('sha256', SECRETO_TOKEN).update(carga).digest('hex');
  const bufRecibida = Buffer.from(firmaRecibida, 'utf8');
  const bufEsperada = Buffer.from(firmaEsperada, 'utf8');
  if (bufRecibida.length !== bufEsperada.length) return false;
  if (!crypto.timingSafeEqual(bufRecibida, bufEsperada)) return false;
  try {
    const datosToken = JSON.parse(Buffer.from(carga, 'base64url').toString('utf8'));
    return datosToken.rol === 'admin' && Number(datosToken.exp) > Date.now();
  } catch {
    return false;
  }
}

/**
 * Middleware que exige un token Bearer válido en la cabecera `Authorization`.
 * @param {import('express').Request} solicitud Solicitud HTTP entrante.
 * @param {import('express').Response} respuesta Respuesta HTTP saliente.
 * @param {import('express').NextFunction} siguiente Siguiente middleware o manejador.
 */
const verificarAdmin = (solicitud, respuesta, siguiente) =>
  esTokenValido((solicitud.headers.authorization || '').replace('Bearer ', ''))
    ? siguiente()
    : respuesta.status(401).json({ error: 'Se requiere iniciar sesión como administrador' });

/* ===== Fábrica de recursos REST ===== */

/** Envuelve controladores asíncronos en Express 4 para delegar errores al manejador global. */
const manejar = fn => (solicitud, respuesta, siguiente) =>
  Promise.resolve(fn(solicitud, respuesta, siguiente)).catch(siguiente);

/** Convierte y valida un identificador de ruta como entero positivo. */
const parsearIdPositivo = valor => {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
};

/** Operaciones SQL en PostgreSQL para cada colección editable. */
const adaptadoresBd = {
  cultivos: {
    listar: async zonaId => {
      const sql = getSql();
      return zonaId !== undefined
        ? sql`SELECT id, nombre, variedades, comunidades, altitud, zona_id AS "zonaId" FROM cultivos WHERE zona_id = ${zonaId} ORDER BY id ASC`
        : sql`SELECT id, nombre, variedades, comunidades, altitud, zona_id AS "zonaId" FROM cultivos ORDER BY id ASC`;
    },
    obtener: async id => {
      const sql = getSql();
      const filas = await sql`SELECT id, nombre, variedades, comunidades, altitud, zona_id AS "zonaId" FROM cultivos WHERE id = ${id}`;
      return filas[0] || null;
    },
    crear: async datos => {
      const sql = getSql();
      const filas = await sql`
        INSERT INTO cultivos (nombre, variedades, comunidades, altitud, zona_id)
        VALUES (${datos.nombre}, ${datos.variedades}, ${datos.comunidades}, ${datos.altitud}, ${datos.zonaId})
        RETURNING id, nombre, variedades, comunidades, altitud, zona_id AS "zonaId"
      `;
      return filas[0];
    },
    actualizar: async (id, datos) => {
      const sql = getSql();
      const filas = await sql`
        UPDATE cultivos SET
          nombre = COALESCE(${datos.nombre ?? null}, nombre),
          variedades = COALESCE(${datos.variedades ?? null}, variedades),
          comunidades = COALESCE(${datos.comunidades ?? null}, comunidades),
          altitud = COALESCE(${datos.altitud ?? null}, altitud),
          zona_id = COALESCE(${datos.zonaId ?? null}, zona_id)
        WHERE id = ${id}
        RETURNING id, nombre, variedades, comunidades, altitud, zona_id AS "zonaId"
      `;
      return filas[0] || null;
    },
    eliminar: async id => {
      const sql = getSql();
      const filas = await sql`DELETE FROM cultivos WHERE id = ${id} RETURNING id`;
      return filas.length > 0;
    }
  },
  alertas: {
    listar: async zonaId => {
      const sql = getSql();
      return zonaId !== undefined
        ? sql`SELECT id, via, estado, detalle, zona_id AS "zonaId" FROM alertas WHERE zona_id = ${zonaId} ORDER BY id ASC`
        : sql`SELECT id, via, estado, detalle, zona_id AS "zonaId" FROM alertas ORDER BY id ASC`;
    },
    obtener: async id => {
      const sql = getSql();
      const filas = await sql`SELECT id, via, estado, detalle, zona_id AS "zonaId" FROM alertas WHERE id = ${id}`;
      return filas[0] || null;
    },
    crear: async datos => {
      const sql = getSql();
      const filas = await sql`
        INSERT INTO alertas (via, estado, detalle, zona_id)
        VALUES (${datos.via}, ${datos.estado}, ${datos.detalle}, ${datos.zonaId})
        RETURNING id, via, estado, detalle, zona_id AS "zonaId"
      `;
      return filas[0];
    },
    actualizar: async (id, datos) => {
      const sql = getSql();
      const filas = await sql`
        UPDATE alertas SET
          via = COALESCE(${datos.via ?? null}, via),
          estado = COALESCE(${datos.estado ?? null}, estado),
          detalle = COALESCE(${datos.detalle ?? null}, detalle),
          zona_id = COALESCE(${datos.zonaId ?? null}, zona_id)
        WHERE id = ${id}
        RETURNING id, via, estado, detalle, zona_id AS "zonaId"
      `;
      return filas[0] || null;
    },
    eliminar: async id => {
      const sql = getSql();
      const filas = await sql`DELETE FROM alertas WHERE id = ${id} RETURNING id`;
      return filas.length > 0;
    }
  },
  eventos: {
    listar: async zonaId => {
      const sql = getSql();
      return zonaId !== undefined
        ? sql`SELECT id, titulo, lugar, descripcion, zona_id AS "zonaId", mes_inicio AS "mesInicio", mes_fin AS "mesFin" FROM eventos WHERE zona_id = ${zonaId} ORDER BY id ASC`
        : sql`SELECT id, titulo, lugar, descripcion, zona_id AS "zonaId", mes_inicio AS "mesInicio", mes_fin AS "mesFin" FROM eventos ORDER BY id ASC`;
    },
    obtener: async id => {
      const sql = getSql();
      const filas = await sql`SELECT id, titulo, lugar, descripcion, zona_id AS "zonaId", mes_inicio AS "mesInicio", mes_fin AS "mesFin" FROM eventos WHERE id = ${id}`;
      return filas[0] || null;
    },
    crear: async datos => {
      const sql = getSql();
      const filas = await sql`
        INSERT INTO eventos (titulo, lugar, descripcion, zona_id, mes_inicio, mes_fin)
        VALUES (${datos.titulo}, ${datos.lugar}, ${datos.descripcion}, ${datos.zonaId}, ${datos.mesInicio}, ${datos.mesFin})
        RETURNING id, titulo, lugar, descripcion, zona_id AS "zonaId", mes_inicio AS "mesInicio", mes_fin AS "mesFin"
      `;
      return filas[0];
    },
    actualizar: async (id, datos) => {
      const sql = getSql();
      const filas = await sql`
        UPDATE eventos SET
          titulo = COALESCE(${datos.titulo ?? null}, titulo),
          lugar = COALESCE(${datos.lugar ?? null}, lugar),
          descripcion = COALESCE(${datos.descripcion ?? null}, descripcion),
          zona_id = COALESCE(${datos.zonaId ?? null}, zona_id),
          mes_inicio = COALESCE(${datos.mesInicio ?? null}, mes_inicio),
          mes_fin = COALESCE(${datos.mesFin ?? null}, mes_fin)
        WHERE id = ${id}
        RETURNING id, titulo, lugar, descripcion, zona_id AS "zonaId", mes_inicio AS "mesInicio", mes_fin AS "mesFin"
      `;
      return filas[0] || null;
    },
    eliminar: async id => {
      const sql = getSql();
      const filas = await sql`DELETE FROM eventos WHERE id = ${id} RETURNING id`;
      return filas.length > 0;
    }
  }
};

/**
 * Genera un enrutador Express con operaciones REST para un recurso.
 * Usa PostgreSQL cuando `DATABASE_URL` está configurado o almacenamiento en memoria/JSON en caso contrario.
 * Si `esquema` es `null`, solo habilita las rutas de lectura (`GET /` y `GET /:id`).
 * @param {string} nombre Nombre singular del recurso para mensajes de error (ej. `'Cultivo'`).
 * @param {Array<Record<string, unknown>>} lista Arreglo en memoria de respaldo.
 * @param {Record<string, string> | null} esquema Definición de campos editables o `null` para solo lectura.
 * @param {keyof typeof adaptadoresBd | null} [claveBd] Clave del adaptador PostgreSQL.
 * @returns {import('express').Router} Enrutador configurado.
 */
function recurso(nombre, lista, esquema, claveBd = null) {
  const enrutador = express.Router();
  const buscar = id => lista.find(elemento => elemento.id === Number(id));
  const bd = claveBd ? adaptadoresBd[claveBd] : null;
  const usarPg = () => Boolean(bd && usaBaseDeDatos());

  // Listar elementos con filtros opcionales por zonaId y búsqueda de texto libre (?q=).
  enrutador.get('/', manejar(async (solicitud, respuesta) => {
    const { zonaId, q: consulta } = solicitud.query;
    let resultado;
    if (usarPg()) {
      await asegurarEsquema();
      if (zonaId !== undefined) {
        const zonaNum = Number(zonaId);
        resultado = Number.isInteger(zonaNum) ? await bd.listar(zonaNum) : [];
      } else {
        resultado = await bd.listar(undefined);
      }
    } else {
      resultado = lista;
      if (zonaId !== undefined) resultado = resultado.filter(elemento => elemento.zonaId === Number(zonaId));
    }
    if (consulta) {
      const textoBuscado = String(consulta).toLowerCase();
      resultado = resultado.filter(elemento => JSON.stringify(elemento).toLowerCase().includes(textoBuscado));
    }
    respuesta.json({ total: resultado.length, datos: resultado });
  }));

  // Obtener un elemento puntual por su identificador numérico.
  enrutador.get('/:id', manejar(async (solicitud, respuesta) => {
    if (usarPg()) {
      const id = parsearIdPositivo(solicitud.params.id);
      if (!id) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
      await asegurarEsquema();
      const elemento = await bd.obtener(id);
      if (!elemento) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
      return respuesta.json(elemento);
    }
    const elemento = buscar(solicitud.params.id);
    if (!elemento) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
    respuesta.json(elemento);
  }));

  // Los recursos de solo lectura (como zonas) terminan aquí.
  if (!esquema) return enrutador;

  // Crear un nuevo elemento (requiere sesión de administrador).
  enrutador.post('/', verificarAdmin, manejar(async (solicitud, respuesta) => {
    const errores = validar(esquema, solicitud.body, false);
    if (errores.length) return respuesta.status(400).json({ error: 'Datos inválidos', detalles: errores });
    const datosLimpios = limpiar(esquema, solicitud.body);
    if (usarPg()) {
      await asegurarEsquema();
      const nuevoElemento = await bd.crear(datosLimpios);
      return respuesta.status(201).json(nuevoElemento);
    }
    const nuevoElemento = {
      id: Math.max(0, ...lista.map(elemento => elemento.id)) + 1,
      ...datosLimpios
    };
    lista.push(nuevoElemento);
    guardarDatos();
    respuesta.status(201).json(nuevoElemento);
  }));

  // Actualizar parcialmente un elemento existente (requiere sesión de administrador).
  enrutador.patch('/:id', verificarAdmin, manejar(async (solicitud, respuesta) => {
    if (usarPg()) {
      const id = parsearIdPositivo(solicitud.params.id);
      if (!id) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
      await asegurarEsquema();
      const existente = await bd.obtener(id);
      if (!existente) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
      const errores = validar(esquema, solicitud.body, true);
      if (errores.length) return respuesta.status(400).json({ error: 'Datos inválidos', detalles: errores });
      const actualizado = await bd.actualizar(id, limpiar(esquema, solicitud.body));
      return respuesta.json(actualizado);
    }
    const elemento = buscar(solicitud.params.id);
    if (!elemento) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
    const errores = validar(esquema, solicitud.body, true);
    if (errores.length) return respuesta.status(400).json({ error: 'Datos inválidos', detalles: errores });
    Object.assign(elemento, limpiar(esquema, solicitud.body));
    guardarDatos();
    respuesta.json(elemento);
  }));

  // Eliminar un elemento por id (requiere sesión de administrador).
  enrutador.delete('/:id', verificarAdmin, manejar(async (solicitud, respuesta) => {
    if (usarPg()) {
      const id = parsearIdPositivo(solicitud.params.id);
      if (!id) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
      await asegurarEsquema();
      const eliminado = await bd.eliminar(id);
      if (!eliminado) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
      return respuesta.status(204).end();
    }
    const indice = lista.findIndex(elemento => elemento.id === Number(solicitud.params.id));
    if (indice === -1) return respuesta.status(404).json({ error: `${nombre} no encontrado` });
    lista.splice(indice, 1);
    guardarDatos();
    respuesta.status(204).end();
  }));

  return enrutador;
}

/* ===== Endpoints principales de la API ===== */

/** Comprobación rápida de estado del servidor. */
aplicacion.get('/api/salud', (solicitud, respuesta) =>
  respuesta.json({
    estado: 'ok',
    almacenamiento: usaBaseDeDatos() ? 'postgres' : 'archivo',
    hora: new Date().toISOString()
  })
);

/** Autenticación de administrador: valida credenciales y emite un token Bearer firmado. */
aplicacion.post('/api/login', (solicitud, respuesta) => {
  const { usuario, clave } = solicitud.body || {};
  if (usuario !== USUARIO_ADMIN || clave !== CLAVE_ADMIN) {
    return respuesta.status(401).json({ error: 'Usuario o clave incorrectos' });
  }
  const token = crearTokenSesion();
  respuesta.json({ token, rol: 'admin' });
});

aplicacion.use('/api/zonas', recurso('Zona', zonas, null));
aplicacion.use('/api/cultivos', recurso('Cultivo', cultivos, { nombre: 'texto', variedades: 'texto', comunidades: 'texto', altitud: 'texto', zonaId: 'zona' }, 'cultivos'));
aplicacion.use('/api/alertas', recurso('Alerta', alertas, { via: 'texto', estado: 'estado', detalle: 'texto', zonaId: 'zona' }, 'alertas'));
aplicacion.use('/api/eventos', recurso('Evento', eventos, { titulo: 'texto', lugar: 'texto', descripcion: 'texto', zonaId: 'zona', mesInicio: 'mes', mesFin: 'mes' }, 'eventos'));

/* ===== Manejo de rutas desconocidas, SPA y errores ===== */

/** Cualquier ruta bajo /api no definida devuelve 404 en formato JSON. */
aplicacion.use('/api', (solicitud, respuesta) => respuesta.status(404).json({ error: 'Ruta no encontrada' }));

/** Respaldo para peticiones GET fuera de /api: entrega la aplicación React si ya fue compilada. */
aplicacion.use((solicitud, respuesta, siguiente) =>
  (solicitud.method === 'GET' && fs.existsSync(path.join(CARPETA_DIST, 'index.html')))
    ? respuesta.sendFile(path.join(CARPETA_DIST, 'index.html'))
    : siguiente()
);

/** Manejador global de errores: detecta JSON malformado (400) o fallos internos (500). */
aplicacion.use((error, solicitud, respuesta, siguiente) => {
  if (error.type === 'entity.parse.failed') return respuesta.status(400).json({ error: 'JSON malformado' });
  respuesta.status(500).json({ error: 'Error interno del servidor' });
});

aplicacion.datos = { zonas, cultivos, eventos, alertas };
module.exports = aplicacion;

if (require.main === module) {
  const PUERTO = process.env.PORT || 3000;
  aplicacion.listen(PUERTO, () => console.log(`Cosecha Ruta en http://localhost:${PUERTO}`));
}
