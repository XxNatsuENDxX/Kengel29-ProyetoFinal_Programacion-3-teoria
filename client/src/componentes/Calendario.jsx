/**
 * @fileoverview Diagrama de calendario tipo Gantt para visualizar las temporadas de cosecha.
 */

import { useDatos } from '../contexto/Datos.jsx';
import { MESES, emo, rango } from '../utilidades.js';

/**
 * Dibuja una fila por cada evento y doce columnas (una por mes).
 * Si un rango cruza el cambio de año (ej. `mesInicio: 10, mesFin: 3`), se divide en dos barras:
 * octubre-diciembre y enero-marzo.
 */
export default function Calendario() {
  const { eventos } = useDatos();
  const mesActual = new Date().getMonth() + 1;

  return (
    <div className="gantt">
      <span />
      {MESES.map((mes, indice) => (
        <b key={mes} className={indice + 1 === mesActual ? 'hoy' : ''}>{mes.slice(0, 3)}</b>
      ))}
      {eventos.map((evento, indice) => {
        const fila = indice + 2;
        const tramos = evento.mesInicio <= evento.mesFin
          ? [[evento.mesInicio, evento.mesFin]]
          : [[evento.mesInicio, 12], [1, evento.mesFin]];

        return [
          <div key={`n${evento.id}`} className="g-n" style={{ gridRow: fila, gridColumn: 1 }}>
            {emo(evento.titulo + ' ' + evento.descripcion)} {evento.titulo}
          </div>,
          <div key={`f${evento.id}`} className="g-f" style={{ gridRow: fila }} />,
          ...tramos.map(([mesDesde, mesHasta]) => (
            <div
              key={`b${evento.id}${mesDesde}`}
              className="g-b"
              style={{ gridRow: fila, gridColumn: `${mesDesde + 1}/${mesHasta + 2}` }}
              title={`${evento.titulo}: ${rango(evento)}`}
            />
          ))
        ];
      })}
      {eventos.length > 0 && (
        <div
          className="g-h"
          style={{ gridRow: `2/${eventos.length + 2}`, gridColumn: mesActual + 1 }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
