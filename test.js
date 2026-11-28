/**
 * @fileoverview Suite de pruebas de integración para todos los endpoints de la API REST.
 * Levanta el servidor en un puerto efímero usando un archivo temporal como base de datos
 * para no alterar `data/db.json`. Ejecutar con: `npm test`.
 */

const assert = require('node:assert');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// Se redirige la base de datos a un archivo temporal antes de importar el servidor.
process.env.DB_FILE = path.join(os.tmpdir(), 'cosecha-test-' + process.pid + '.json');
fs.rmSync(process.env.DB_FILE, { force: true });

const aplicacion = require('./server');

/** Inicia el servidor en un puerto libre asignado por el sistema y ejecuta los 30 casos de prueba. */
const servidor = aplicacion.listen(0, async () => {
  const baseApi = `http://localhost:${servidor.address().port}/api`;
  let tokenSesion;

  /**
   * Realiza una petición HTTP contra la API de pruebas y devuelve el estado y el JSON recibido.
   * @param {string} metodo Método HTTP (`GET`, `POST`, `PATCH`, `DELETE`).
   * @param {string} ruta Ruta relativa a `/api`.
   * @param {unknown} [cuerpo] Objeto a serializar como JSON.
   * @param {string} [cuerpoCrudo] Texto sin serializar para probar errores de parseo JSON.
   * @returns {Promise<{estado: number, datos: any}>} Código de estado y cuerpo parseado.
   */
  const llamar = async (metodo, ruta, cuerpo, cuerpoCrudo) => {
    const respuesta = await fetch(baseApi + ruta, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(tokenSesion ? { Authorization: 'Bearer ' + tokenSesion } : {})
      },
      body: cuerpoCrudo ?? (cuerpo ? JSON.stringify(cuerpo) : undefined)
    });
    let datos = null;
    try { datos = await respuesta.json(); } catch { /* Respuestas como 204 no devuelven cuerpo */ }
    return { estado: respuesta.status, datos };
  };

  const casos = [];
  const prueba = (nombre, funcionPrueba) => casos.push([nombre, funcionPrueba]);

  const cultivoValido = { nombre: 'Plátano', variedades: 'Barahonero', comunidades: 'Ocoa', altitud: '0 a 500 msnm', zonaId: 3 };
  const eventoValido = { titulo: 'Feria del plátano', lugar: 'Ocoa', descripcion: 'Feria anual de plátano', zonaId: 3, mesInicio: 4, mesFin: 5 };

  // Salud y autenticación
  prueba('GET /salud -> 200', async () => assert.equal((await llamar('GET', '/salud')).estado, 200));
  prueba('POST /login clave incorrecta -> 401', async () => assert.equal((await llamar('POST', '/login', { usuario: 'admin', clave: 'x' })).estado, 401));
  prueba('POST /cultivos sin sesión (visitante) -> 401', async () => assert.equal((await llamar('POST', '/cultivos', cultivoValido)).estado, 401));
  prueba('POST /login correcto -> 200 con token', async () => {
    const respuesta = await llamar('POST', '/login', { usuario: 'admin', clave: 'valdesia2026' });
    assert.equal(respuesta.estado, 200);
    tokenSesion = respuesta.datos.token;
  });

  // Alertas viales (CRUD completo)
  prueba('GET /alertas -> 200', async () => assert.equal((await llamar('GET', '/alertas')).datos.total, 3));
  prueba('POST/PATCH/DELETE /alertas (admin)', async () => {
    const creada = await llamar('POST', '/alertas', { via: 'Vía de prueba', estado: 'abierto', detalle: 'Sin novedades', zonaId: 1 });
    assert.equal(creada.estado, 201);
    assert.equal((await llamar('PATCH', '/alertas/' + creada.datos.id, { estado: 'critico' })).datos.estado, 'critico');
    assert.equal((await llamar('POST', '/alertas', { via: 'X1', estado: 'raro', detalle: 'xx', zonaId: 1 })).estado, 400);
    assert.equal((await llamar('DELETE', '/alertas/' + creada.datos.id)).estado, 204);
  });

  // Zonas (solo lectura)
  prueba('GET /zonas -> 200 con 3 zonas', async () => {
    const respuesta = await llamar('GET', '/zonas');
    assert.equal(respuesta.estado, 200);
    assert.equal(respuesta.datos.total, 3);
  });
  prueba('GET /zonas/1 -> 200', async () => assert.equal((await llamar('GET', '/zonas/1')).estado, 200));
  prueba('GET /zonas/99 -> 404', async () => assert.equal((await llamar('GET', '/zonas/99')).estado, 404));

  // Cultivos (filtros, validaciones y CRUD)
  prueba('GET /cultivos -> 200', async () => assert.equal((await llamar('GET', '/cultivos')).estado, 200));
  prueba('GET /cultivos?zonaId=2 filtra', async () => {
    const respuesta = await llamar('GET', '/cultivos?zonaId=2');
    assert.ok(respuesta.datos.datos.every(cultivo => cultivo.zonaId === 2));
  });
  let idCultivo;
  prueba('POST /cultivos -> 201', async () => {
    const respuesta = await llamar('POST', '/cultivos', cultivoValido);
    assert.equal(respuesta.estado, 201);
    idCultivo = respuesta.datos.id;
  });
  prueba('POST /cultivos inválido -> 400', async () => assert.equal((await llamar('POST', '/cultivos', { nombre: 'X' })).estado, 400));
  prueba('GET /cultivos/:id creado -> 200', async () => assert.equal((await llamar('GET', '/cultivos/' + idCultivo)).estado, 200));
  prueba('PATCH /cultivos/:id -> 200', async () => {
    const respuesta = await llamar('PATCH', '/cultivos/' + idCultivo, { altitud: '0 a 600 msnm' });
    assert.equal(respuesta.estado, 200);
    assert.equal(respuesta.datos.altitud, '0 a 600 msnm');
  });
  prueba('PATCH /cultivos/999 -> 404', async () => assert.equal((await llamar('PATCH', '/cultivos/999', { altitud: 'xx' })).estado, 404));
  prueba('DELETE /cultivos/:id -> 204', async () => assert.equal((await llamar('DELETE', '/cultivos/' + idCultivo)).estado, 204));
  prueba('DELETE repetido -> 404', async () => assert.equal((await llamar('DELETE', '/cultivos/' + idCultivo)).estado, 404));

  // Eventos (búsqueda, validación de meses/zonas y CRUD)
  prueba('GET /eventos -> 200', async () => assert.equal((await llamar('GET', '/eventos')).estado, 200));
  prueba('GET /eventos?q=mango busca', async () => assert.equal((await llamar('GET', '/eventos?q=mango')).datos.total, 1));
  let idEvento;
  prueba('POST /eventos -> 201', async () => {
    const respuesta = await llamar('POST', '/eventos', eventoValido);
    assert.equal(respuesta.estado, 201);
    idEvento = respuesta.datos.id;
  });
  prueba('POST /eventos mes 13 -> 400', async () => assert.equal((await llamar('POST', '/eventos', { ...eventoValido, mesInicio: 13 })).estado, 400));
  prueba('POST /eventos zona inexistente -> 400', async () => assert.equal((await llamar('POST', '/eventos', { ...eventoValido, zonaId: 99 })).estado, 400));
  prueba('PATCH /eventos/:id -> 200', async () => assert.equal((await llamar('PATCH', '/eventos/' + idEvento, { mesFin: 6 })).estado, 200));
  prueba('PATCH /eventos/:id vacío -> 400', async () => assert.equal((await llamar('PATCH', '/eventos/' + idEvento, {})).estado, 400));
  prueba('DELETE /eventos/:id -> 204', async () => assert.equal((await llamar('DELETE', '/eventos/' + idEvento)).estado, 204));
  prueba('GET /eventos/999 -> 404', async () => assert.equal((await llamar('GET', '/eventos/999')).estado, 404));

  // Persistencia en archivo JSON y manejo de errores HTTP
  prueba('Persistencia: los cambios quedan en el archivo', async () => {
    const creado = await llamar('POST', '/cultivos', { ...cultivoValido, nombre: 'Yuca' });
    const guardado = JSON.parse(fs.readFileSync(process.env.DB_FILE, 'utf8'));
    assert.ok(guardado.cultivos.some(elemento => elemento.nombre === 'Yuca'));
    await llamar('DELETE', '/cultivos/' + creado.datos.id);
    assert.ok(!JSON.parse(fs.readFileSync(process.env.DB_FILE, 'utf8')).cultivos.some(elemento => elemento.nombre === 'Yuca'));
  });
  prueba('JSON malformado -> 400', async () => assert.equal((await llamar('POST', '/eventos', null, '{mal')).estado, 400));
  prueba('Ruta desconocida -> 404', async () => assert.equal((await llamar('GET', '/nada')).estado, 404));

  // Ejecución secuencial y reporte final
  let fallos = 0;
  for (const [nombre, funcionPrueba] of casos) {
    try {
      await funcionPrueba();
      console.log('✔', nombre);
    } catch (error) {
      fallos++;
      console.log('✘', nombre, '-', error.message);
    }
  }
  console.log(`\n${casos.length - fallos}/${casos.length} pruebas superadas`);
  fs.rmSync(process.env.DB_FILE, { force: true });
  servidor.close();
  process.exit(fallos ? 1 : 0);
});
