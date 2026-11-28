/**
 * @fileoverview Panel modal que lista las alertas actuales del estado de las carreteras.
 */

import { useDatos } from '../contexto/Datos.jsx';
import { useInterfaz } from '../contexto/UI.jsx';
import { ETQ } from '../utilidades.js';
import Acciones from './Acciones.jsx';
import BotonNuevo from './BotonNuevo.jsx';

/** Muestra cada alerta vial con su nivel de riesgo y controles de edición para administradores. */
export default function PanelVial() {
  const { alertas } = useDatos();
  const { cerrar } = useInterfaz();

  return (
    <>
      <h2 id="dlg-t">🚧 Estado de las carreteras</h2>
      {alertas.length === 0 && <p className="vacio">Sin reportes.</p>}
      {alertas.map(alerta => (
        <div className="al" key={alerta.id}>
          <strong>{alerta.via}</strong>{' '}
          <span className={`est e-${alerta.estado}`} style={{ cursor: 'default' }}>{ETQ[alerta.estado]}</span>
          <p>{alerta.detalle}</p>
          <Acciones recurso="alertas" id={alerta.id} />
        </div>
      ))}
      <div className="botones">
        <BotonNuevo recurso="alertas" texto="Nueva alerta" />
        <button className="boton boton-sec" type="button" onClick={cerrar}>Cerrar</button>
      </div>
    </>
  );
}
