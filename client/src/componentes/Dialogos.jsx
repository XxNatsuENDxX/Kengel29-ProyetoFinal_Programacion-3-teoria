/**
 * @fileoverview Enrutador de diálogos modales según el estado global `dialogo`.
 */

import { useInterfaz } from '../contexto/UI.jsx';
import Modal from './Modal.jsx';
import Login from './Login.jsx';
import PanelVial from './PanelVial.jsx';
import Formulario from './Formulario.jsx';

/** Renderiza dentro de `<Modal />` el contenido correspondiente al tipo de diálogo abierto. */
export default function Dialogos() {
  const { dialogo, cerrar } = useInterfaz();
  if (!dialogo) return null;

  // La clave fuerza a desmontar/montar el modal al cambiar entre vistas (p. ej. de alertas a formulario).
  const clave = `${dialogo.tipo}-${dialogo.recurso || ''}-${dialogo.id || ''}`;
  return (
    <Modal key={clave} onCerrar={cerrar}>
      {dialogo.tipo === 'login' && <Login />}
      {dialogo.tipo === 'vial' && <PanelVial />}
      {dialogo.tipo === 'form' && <Formulario recurso={dialogo.recurso} id={dialogo.id} />}
    </Modal>
  );
}
