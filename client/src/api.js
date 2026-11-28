/**
 * @fileoverview Cliente HTTP de la API propia de Cosecha Ruta.
 * Centraliza las peticiones `fetch` hacia `/api` y normaliza la respuesta.
 */

/**
 * Envía una solicitud JSON a la API REST del backend.
 * Nunca lanza excepciones; siempre devuelve `{ exito, estado, datos }`.
 *
 * @param {string} ruta Ruta relativa bajo `/api` (ej. `'/cultivos'` o `'/login'`).
 * @param {{metodo?: string, cuerpo?: unknown, token?: string | null}} [opciones] Configuración de la petición.
 * @returns {Promise<{exito: boolean, estado: number, datos: any}>} Resultado normalizado de la petición.
 */
export async function api(ruta, { metodo = 'GET', cuerpo, token } = {}) {
  try {
    const respuesta = await fetch('/api' + ruta, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {})
      },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    let datos = null;
    try { datos = await respuesta.json(); } catch { /* Respuestas como 204 No Content no traen cuerpo JSON */ }
    return { exito: respuesta.ok, estado: respuesta.status, datos };
  } catch {
    return { exito: false, estado: 0, datos: { error: 'Sin conexión con el servidor. Ejecuta: npm start' } };
  }
}
