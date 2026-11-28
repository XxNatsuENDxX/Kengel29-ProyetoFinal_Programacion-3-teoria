/**
 * @fileoverview Página del calendario anual de cosecha.
 * Envuelve el diagrama tipo Gantt en una región desplazable accesible con teclado.
 */

import { useTitulo } from '../hooks.js';
import Calendario from '../componentes/Calendario.jsx';
import Estado from '../componentes/Estado.jsx';

/** Vista de calendario anual de temporadas y eventos de cosecha. */
export default function CalendarioPagina() {
  useTitulo('Calendario de cosecha');

  return (
    <div className="alt" id="calendario">
      <section className="bq" aria-labelledby="t-k">
        <h1 id="t-k" style={{ fontSize: '2rem' }}>Calendario de cosecha</h1>
        <p>Cada barra muestra los meses en que ocurre el evento. El mes actual aparece marcado.</p>
        <div className="scroll" tabIndex={0} role="region" aria-label="Calendario anual, con desplazamiento horizontal">
          <Estado><Calendario /></Estado>
        </div>
      </section>
    </div>
  );
}
