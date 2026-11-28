/**
 * @fileoverview Página de seguimiento por zona productiva.
 * Muestra cada zona de la región Valdesia con sus cultivos, comunidades, acceso y estado vial.
 */

import { useDatos } from '../contexto/Datos.jsx';
import { useTitulo } from '../hooks.js';
import Estado from '../componentes/Estado.jsx';
import TarjetaZona from '../componentes/TarjetaZona.jsx';

/** Vista de seguimiento de la ruta organizada por zonas. */
export default function Seguimiento() {
  const { zonas } = useDatos();
  useTitulo('Seguimiento de la ruta');

  return (
    <div className="alt mapa" id="seguimiento">
      <section className="bq" aria-labelledby="t-s">
        <div className="cab">
          <div className="card" style={{ padding: '1rem 1.5rem .2rem' }}>
            <h1 id="t-s" style={{ fontSize: '2rem' }}>Seguimiento de la ruta</h1>
            <p>Qué se cultiva en cada zona, cómo llegar y cómo está la carretera.</p>
          </div>
        </div>
        <Estado>
          <div className="grid">{zonas.map(zona => <TarjetaZona key={zona.id} zona={zona} />)}</div>
        </Estado>
      </section>
    </div>
  );
}
