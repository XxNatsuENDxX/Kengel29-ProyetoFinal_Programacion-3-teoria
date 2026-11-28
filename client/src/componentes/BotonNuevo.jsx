/**
 * @fileoverview Botón reutilizable para abrir el formulario de creación de un recurso.
 */

import { useAutenticacion } from '../contexto/Auth.jsx';
import { useInterfaz } from '../contexto/UI.jsx';

/**
 * Botón visible únicamente para administradores que abre el modal en modo creación.
 * @param {{recurso: 'eventos'|'cultivos'|'alertas', texto: string}} props Recurso destino y etiqueta del botón.
 */
export default function BotonNuevo({ recurso, texto }) {
  const { esAdmin } = useAutenticacion();
  const { abrir } = useInterfaz();
  if (!esAdmin) return null;

  return (
    <button className="boton solo-admin" type="button" onClick={() => abrir({ tipo: 'form', recurso })}>
      ＋ {texto}
    </button>
  );
}
