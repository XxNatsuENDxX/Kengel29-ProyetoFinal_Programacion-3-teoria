import { useDatos } from '../contexto/Datos.jsx';
import { MESES, emo, rango } from '../utilidades.js';

// Diagrama tipo Gantt: una fila por evento, una columna por mes. Un rango como 10→3 cruza el año y se parte en dos barras.
export default function Calendario() {
  const { eventos } = useDatos();
  const hoy = new Date().getMonth() + 1;
  return (
    <div className="gantt">
      <span />
      {MESES.map((m, i) => <b key={m} className={i + 1 === hoy ? 'hoy' : ''}>{m.slice(0, 3)}</b>)}
      {eventos.map((e, i) => {
        const fila = i + 2;
        const tramos = e.mesInicio <= e.mesFin ? [[e.mesInicio, e.mesFin]] : [[e.mesInicio, 12], [1, e.mesFin]];
        return [
          <div key={`n${e.id}`} className="g-n" style={{ gridRow: fila, gridColumn: 1 }}>{emo(e.titulo + ' ' + e.descripcion)} {e.titulo}</div>,
          <div key={`f${e.id}`} className="g-f" style={{ gridRow: fila }} />,
          ...tramos.map(([a, b]) => <div key={`b${e.id}${a}`} className="g-b" style={{ gridRow: fila, gridColumn: `${a + 1}/${b + 2}` }} title={`${e.titulo}: ${rango(e)}`} />)
        ];
      })}
      {eventos.length > 0 && <div className="g-h" style={{ gridRow: `2/${eventos.length + 2}`, gridColumn: hoy + 1 }} aria-hidden="true" />}
    </div>
  );
}
