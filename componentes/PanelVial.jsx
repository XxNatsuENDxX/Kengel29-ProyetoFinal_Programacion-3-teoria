import { useDatos } from '../contexto/Datos.jsx';
import { useUI } from '../contexto/UI.jsx';
import { ETQ } from '../utilidades.js';
import Acciones from './Acciones.jsx';
import BotonNuevo from './BotonNuevo.jsx';

export default function PanelVial() {
  const { alertas } = useDatos();
  const { cerrar } = useUI();
  return (
    <>
      <h2 id="dlg-t">🚧 Estado de las carreteras</h2>
      {alertas.length === 0 && <p className="vacio">Sin reportes.</p>}
      {alertas.map(a => (
        <div className="al" key={a.id}>
          <strong>{a.via}</strong> <span className={`est e-${a.estado}`} style={{ cursor: 'default' }}>{ETQ[a.estado]}</span>
          <p>{a.detalle}</p>
          <Acciones rec="alertas" id={a.id} />
        </div>
      ))}
      <div className="botones">
        <BotonNuevo rec="alertas" texto="Nueva alerta" />
        <button className="boton boton-sec" type="button" onClick={cerrar}>Cerrar</button>
      </div>
    </>
  );
}
