/**
 * @fileoverview Franja animada de carretera con un camión SVG interactivo.
 * Al hacer clic o presionar Enter sobre el vehículo se abre el panel del estado vial.
 */

import { useInterfaz } from '../contexto/UI.jsx';

/**
 * Dibuja una rueda del camión centrada horizontalmente en `posicionX`.
 * @param {{posicionX: number | string}} props Coordenada X del centro de la rueda.
 */
const Rueda = ({ posicionX }) => (
  <g className="rueda">
    <circle cx={posicionX} cy="27" r="5" fill="#333" stroke="#fff" />
    <path d={`M${posicionX} 23v8`} stroke="#fff" />
  </g>
);

/** Pista animada con líneas discontinuas y un camión que abre el panel de alertas viales. */
export default function Carretera() {
  const { abrir } = useInterfaz();

  return (
    <div className="carretera" aria-label="Camión en la carretera">
      <div className="raya" />
      <button className="vehiculo" type="button" onClick={() => abrir({ tipo: 'vial' })} aria-label="Ver el estado de las carreteras">
        <span className="badge">🚚 Toca para ver el estado de las carreteras</span>
        <svg width="90" height="42" viewBox="0 0 75 35" aria-hidden="true">
          <rect x="2" y="5" width="45" height="20" rx="3" fill="#1F5FA8" stroke="#fff" strokeWidth="1.5" />
          <circle cx="14" cy="15" r="4" fill="#E26B4F" />
          <circle cx="26" cy="15" r="4" fill="#E26B4F" />
          <circle cx="38" cy="15" r="4" fill="#9BC53D" />
          <path d="M47 12h11l10 8v5H47z" fill="#4A6320" stroke="#fff" strokeWidth="1.5" />
          <path d="M51 14h7l6 5H51z" fill="#EFEBE0" />
          <Rueda posicionX="12" />
          <Rueda posicionX="36" />
          <Rueda posicionX="58" />
        </svg>
      </button>
    </div>
  );
}
