/**
 * @fileoverview Página de portada de Cosecha Ruta.
 * Presenta la región Valdesia, el planteamiento del problema vial, el público objetivo
 * y accesos directos al panel de carreteras y al calendario de cosecha.
 */

import { Link } from 'react-router-dom';
import { useInterfaz } from '../contexto/UI.jsx';
import { useTitulo } from '../hooks.js';

/** Vista principal de bienvenida. */
export default function Inicio() {
  const { abrir } = useInterfaz();
  useTitulo('Rastreando la Cosecha en Valdesia');

  return (
    <section id="inicio" className="bq portada" aria-labelledby="t-p">
      <div>
        <p className="region">Región Valdesia: San Cristóbal, Peravia y San José de Ocoa</p>
        <h1 id="t-p">Cosecha Ruta</h1>
        <p className="lema">Encuentra qué se cosecha, dónde y cuándo, y sigue la ruta paso a paso.</p>
        <h2 className="sub">Planteamiento del problema</h2>
        <p>La Vuelta de la Paloma y Las Mayitas: Puntos críticos por desprendimiento de rocas y caída de capa asfáltica durante lluvias intensas. El tramo Baní hasta Cruce de Ocoa (Carretera Sánchez): Afectado por deslizamientos en laderas cercanas y cruce de cañadas que arrastran lodo y escombros a la vía. Carretera Cambita Garabitos, Mucha Agua, El Cacao: Zona de producción de aguacate y café. Es una de las vías montañosas con mayor frecuencia de derrumbes de tierra y rocas que dejan incomunicados a los productores.</p>
        <h2 className="sub">Público objetivo</h2>
        <p>Turistas y familias, compradores de negocios, productores, cooperativas, y personas con discapacidad que necesitan información fácil de usar.</p>
        <div className="botones">
          <button className="boton" type="button" onClick={() => abrir({ tipo: 'vial' })}>🚧 Estado de las carreteras</button>
          <Link className="boton boton-sec" to="/calendario">📅 Ver calendario</Link>
        </div>
      </div>
      <figure className="foto">
        <img src="/imagenes/presa-valdesia.webp" alt="Vista de la presa de Valdesia rodeada de montañas verdes, con árboles frutales y plantas de plátano en primer plano" width="1100" height="825" />
        <figcaption>Presa de Valdesia, entre las montañas verdes de la región.</figcaption>
      </figure>
    </section>
  );
}
