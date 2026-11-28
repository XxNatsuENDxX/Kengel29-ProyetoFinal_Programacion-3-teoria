/**
 * @fileoverview Página de puntos de cosecha (cultivos).
 * Muestra las tarjetas de cada cultivo con variedades, comunidades, zona y barra de altitud.
 */

import { useDatos } from '../contexto/Datos.jsx';
import { useTitulo } from '../hooks.js';
import BotonNuevo from '../componentes/BotonNuevo.jsx';
import Estado from '../componentes/Estado.jsx';
import TarjetaCultivo from '../componentes/TarjetaCultivo.jsx';

/** Vista del listado de cultivos por zona y altitud. */
export default function Puntos() {
  const { cultivos } = useDatos();
  useTitulo('Puntos de cosecha');

  return (
    <section id="puntos" className="bq" aria-labelledby="t-c">
      <div className="cab">
        <div>
          <h1 id="t-c" style={{ fontSize: '2rem' }}>Puntos de cosecha</h1>
          <p>Cultivos por zona y altura, para planear tu visita.</p>
        </div>
        <BotonNuevo recurso="cultivos" texto="Nuevo cultivo" />
      </div>
      <Estado>
        <div className="grid">
          {cultivos.map(cultivo => <TarjetaCultivo key={cultivo.id} cultivo={cultivo} />)}
          {cultivos.length === 0 && <p className="vacio">Aún no hay cultivos registrados.</p>}
        </div>
      </Estado>
      <figure className="foto" style={{ marginTop: '2rem' }}>
        <img src="/imagenes/cultivos.png" alt="Campo de cultivo con surcos de plantas verdes sobre tierra rojiza" width="500" height="282" style={{ minHeight: 0, maxHeight: 340 }} />
        <figcaption>Surcos de cultivo en tierra rojiza.</figcaption>
      </figure>
    </section>
  );
}
