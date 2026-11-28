/**
 * @fileoverview Tarjeta individual de evento o temporada de cosecha.
 */

import { emo, rango } from '../utilidades.js';
import Acciones from './Acciones.jsx';

/**
 * Tarjeta informativa de un evento de cosecha.
 * @param {{evento: {id: number, titulo: string, lugar: string, descripcion: string, mesInicio: number, mesFin: number}}} props
 */
export default function TarjetaEvento({ evento }) {
  return (
    <article className="card ev">
      <div className="emo" aria-hidden="true">{emo(evento.titulo + ' ' + evento.descripcion)}</div>
      <p className="mes">{rango(evento)}</p>
      <h3>{evento.titulo}</h3>
      <p className="lugar">{evento.lugar}</p>
      <p>{evento.descripcion}</p>
      <Acciones recurso="eventos" id={evento.id} />
    </article>
  );
}
