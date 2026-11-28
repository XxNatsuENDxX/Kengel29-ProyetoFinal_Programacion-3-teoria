/**
 * @fileoverview Tarjeta individual de cultivo con barra visual proporcional a su altitud.
 */

import { useDatos } from '../contexto/Datos.jsx';
import { emo } from '../utilidades.js';
import Acciones from './Acciones.jsx';

/**
 * Calcula el porcentaje de ancho de la barra de altitud respecto a un tope de 1,300 msnm.
 * @param {string} altitud Texto descriptivo de altitud (ej. `'600 a 1,300 msnm'`).
 * @returns {number} Porcentaje entre 0 y 100.
 */
const anchoBarra = altitud => {
  const numeros = (altitud.match(/[\d,]+/g) || []).map(valorTexto => +valorTexto.replace(',', ''));
  return numeros.length ? Math.min(100, Math.max(...numeros) / 1300 * 100) : 0;
};

/**
 * Tarjeta informativa de un cultivo de la región.
 * @param {{cultivo: {id: number, nombre: string, variedades: string, comunidades: string, altitud: string, zonaId: number}}} props
 */
export default function TarjetaCultivo({ cultivo }) {
  const { nombreZona } = useDatos();
  const estiloParrafo = { margin: '.2rem 0' };

  return (
    <article className="card">
      <div className="emo" aria-hidden="true">{emo(cultivo.nombre)}</div>
      <h3>{cultivo.nombre}</h3>
      <p style={estiloParrafo}><strong>Variedades:</strong> {cultivo.variedades}</p>
      <p style={estiloParrafo}><strong>Dónde:</strong> {cultivo.comunidades}</p>
      <p style={estiloParrafo}><strong>Zona:</strong> {nombreZona(cultivo.zonaId)}</p>
      <p style={estiloParrafo}><strong>Altitud:</strong> {cultivo.altitud}</p>
      <div className="alt-barra" aria-hidden="true">
        <i style={{ width: anchoBarra(cultivo.altitud) + '%' }} />
      </div>
      <Acciones recurso="cultivos" id={cultivo.id} />
    </article>
  );
}
