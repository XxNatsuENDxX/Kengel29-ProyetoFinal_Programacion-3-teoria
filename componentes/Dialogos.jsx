import { useUI } from '../contexto/UI.jsx';
import Modal from './Modal.jsx';
import Login from './Login.jsx';
import PanelVial from './PanelVial.jsx';
import Formulario from './Formulario.jsx';

// Muestra el diálogo que indique el estado global `modal`.
export default function Dialogos() {
  const { modal, cerrar } = useUI();
  if (!modal) return null;
  // La clave reinicia el diálogo al pasar de uno a otro (p. ej. de la lista de alertas a su formulario).
  const clave = `${modal.tipo}-${modal.rec || ''}-${modal.id || ''}`;
  return (
    <Modal key={clave} onCerrar={cerrar}>
      {modal.tipo === 'login' && <Login />}
      {modal.tipo === 'vial' && <PanelVial />}
      {modal.tipo === 'form' && <Formulario rec={modal.rec} id={modal.id} />}
    </Modal>
  );
}
