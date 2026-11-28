import { emo, rango } from '../utilidades.js';
import Acciones from './Acciones.jsx';

export default function TarjetaEvento({ evento: e }) {
  return (
    <article className="card ev">
      <div className="emo" aria-hidden="true">{emo(e.titulo + ' ' + e.descripcion)}</div>
      <p className="mes">{rango(e)}</p>
      <h3>{e.titulo}</h3>
      <p className="lugar">{e.lugar}</p>
      <p>{e.descripcion}</p>
      <Acciones rec="eventos" id={e.id} />
    </article>
  );
}
