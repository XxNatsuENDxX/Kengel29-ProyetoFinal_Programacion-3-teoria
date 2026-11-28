/**
 * @fileoverview Utilidades compartidas, constantes de dominio, esquemas de formularios
 * y validación en el cliente para eventos, cultivos y alertas viales.
 */

/** Nombres completos de los doce meses del año (índice 0 = Enero). */
export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Etiquetas visuales asociadas a cada estado de carretera. */
export const ETQ = { critico: '🔴 Crítico', precaucion: '🟠 Precaución', abierto: '🟢 Libre' };

/**
 * Devuelve un emoji representativo según las palabras clave encontradas en un texto.
 * @param {string} texto Título, nombre del cultivo o descripción a evaluar.
 * @returns {string} Emoji representativo del producto agrícola.
 */
export const emo = texto => {
  texto = texto.toLowerCase();
  return /café|cafe/.test(texto) ? '☕' : /aguacate/.test(texto) ? '🥑' : /mango/.test(texto) ? '🥭' : /tomate|pimiento|invernadero|vegetal/.test(texto) ? '🍅' : /cebolla/.test(texto) ? '🧅' : '🌱';
};

/**
 * Formatea el rango de meses de un evento de cosecha en texto legible.
 * @param {{mesInicio: number, mesFin: number}} evento Evento con mes de inicio y fin (1-12).
 * @returns {string} Texto formateado (ej. `'Todo el año'`, `'Junio'` o `'Octubre a Marzo'`).
 */
export const rango = evento =>
  evento.mesInicio === 1 && evento.mesFin === 12 ? 'Todo el año'
    : evento.mesInicio === evento.mesFin ? MESES[evento.mesInicio - 1]
    : `${MESES[evento.mesInicio - 1]} a ${MESES[evento.mesFin - 1]}`;

/**
 * Esquema de cada recurso editable: define los campos que dibuja el componente `Formulario`
 * y las reglas básicas de validación en el cliente (el servidor vuelve a validar todo).
 */
export const ESQUEMAS = {
  eventos: {
    nombre: 'evento',
    campos: [
      { clave: 'titulo', etiqueta: 'Título', tipo: 'texto' },
      { clave: 'lugar', etiqueta: 'Lugar', tipo: 'texto' },
      { clave: 'zonaId', etiqueta: 'Zona', tipo: 'zona' },
      { clave: 'mesInicio', etiqueta: 'Mes de inicio', tipo: 'mes' },
      { clave: 'mesFin', etiqueta: 'Mes de fin', tipo: 'mes' },
      { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area' }
    ]
  },
  cultivos: {
    nombre: 'cultivo',
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto' },
      { clave: 'variedades', etiqueta: 'Variedades', tipo: 'texto' },
      { clave: 'comunidades', etiqueta: 'Comunidades', tipo: 'texto' },
      { clave: 'altitud', etiqueta: 'Altitud (ej. 0 a 200 msnm)', tipo: 'texto' },
      { clave: 'zonaId', etiqueta: 'Zona', tipo: 'zona' }
    ]
  },
  alertas: {
    nombre: 'alerta de carretera',
    campos: [
      { clave: 'via', etiqueta: 'Vía', tipo: 'texto' },
      { clave: 'estado', etiqueta: 'Estado', tipo: 'estado' },
      { clave: 'detalle', etiqueta: 'Detalle', tipo: 'area' },
      { clave: 'zonaId', etiqueta: 'Zona', tipo: 'zona' }
    ]
  }
};

/**
 * Valida los valores ingresados en un formulario usando el esquema del recurso.
 * @param {'eventos'|'cultivos'|'alertas'} recurso Clave del recurso en `ESQUEMAS`.
 * @param {Record<string, unknown>} valores Valores actuales del formulario.
 * @returns {string[]} Lista de mensajes de error (vacía si todo es válido).
 */
export function validarFormulario(recurso, valores) {
  const errores = [];
  for (const { clave, etiqueta, tipo } of ESQUEMAS[recurso].campos) {
    const valor = valores[clave];
    if (valor === '' || valor === undefined || valor === null) {
      errores.push(`${etiqueta} es obligatorio`);
      continue;
    }
    if ((tipo === 'texto' || tipo === 'area') && (String(valor).trim().length < 2 || String(valor).length > 300)) {
      errores.push(`${etiqueta} debe tener de 2 a 300 caracteres`);
    }
  }
  return errores;
}
