/**
 * @fileoverview Punto de entrada de la función serverless de Vercel.
 * Exporta la aplicación Express definida en `server.js` para atender las rutas `/api/*`.
 */

const aplicacion = require('../server');

module.exports = aplicacion;
