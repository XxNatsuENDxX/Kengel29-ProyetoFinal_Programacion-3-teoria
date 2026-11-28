/**
 * @fileoverview Tarjeta de zona productiva con enlaces directos al estado de sus carreteras.
 */

import { useDatos } from '../contexto/Datos.jsx';
import { useInterfaz } from '../contexto/UI.jsx';
import { ETQ } from '../utilidades.js';

/**
 * Muestra información resumida de una zona de Valdesia y las alertas viales asociadas.
 * @param {{zona: {id: number, nombre: string, cultivos: string, comunidades: string, acceso: string}}} props
 */
export default function TarjetaZona({ zona }) {
  const { alertas } = useDatos();
  const { abrir } = useInterfaz();
  const alertasDeZona = alertas.filter(alerta => alerta.zonaId === zona.id);

  return (
    <article className={`card z${zona.id}`}>
      <h3>{zona.nombre}</h3>
      <p><strong>Cultivos:</strong> {zona.cultivos}.</p>
      <p><strong>Comunidades:</strong> {zona.comunidades}.</p>
      <p><strong>Acceso:</strong> {zona.acceso}.</p>
      <p style={{ margin: 0 }}>
        <strong>Carreteras:</strong><br />
        {alertasDeZona.length
          ? alertasDeZona.map(alerta => (
            <button
              key={alerta.id}
              className={`est e-${alerta.estado}`}
              type="button"
              onClick={() => abrir({ tipo: 'vial' })}
            >
              {ETQ[alerta.estado]} · {alerta.via}
            </button>
          ))
          : ' sin reportes'}
      </p>
    </article>
  );
}
