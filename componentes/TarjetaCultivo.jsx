import { useDatos } from '../contexto/Datos.jsx';
import { emo } from '../utilidades.js';
import Acciones from './Acciones.jsx';

// La barra de altitud es proporcional al valor máximo del texto (1,300 msnm = 100 %).
const anchoBarra = altitud => {
  const n = (altitud.match(/[\d,]+/g) || []).map(x => +x.replace(',', ''));
  return n.length ? Math.min(100, Math.max(...n) / 1300 * 100) : 0;
};

export default function TarjetaCultivo({ cultivo: c }) {
  const { nombreZona } = useDatos();
  const p = { margin: '.2rem 0' };
  return (
    <article className="card">
      <div className="emo" aria-hidden="true">{emo(c.nombre)}</div>
      <h3>{c.nombre}</h3>
      <p style={p}><strong>Variedades:</strong> {c.variedades}</p>
      <p style={p}><strong>Dónde:</strong> {c.comunidades}</p>
      <p style={p}><strong>Zona:</strong> {nombreZona(c.zonaId)}</p>
      <p style={p}><strong>Altitud:</strong> {c.altitud}</p>
      <div className="alt-barra" aria-hidden="true"><i style={{ width: anchoBarra(c.altitud) + '%' }} /></div>
      <Acciones rec="cultivos" id={c.id} />
    </article>
  );
}
