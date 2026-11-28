/**
 * @fileoverview Botonera de edición y eliminación para administradores.
 */

import { useAutenticacion } from '../contexto/Auth.jsx';
import { useDatos } from '../contexto/Datos.jsx';
import { useInterfaz } from '../contexto/UI.jsx';

/**
 * Renderiza los botones «Editar» y «Eliminar» solo cuando el usuario es administrador.
 * @param {{recurso: 'eventos'|'cultivos'|'alertas', id: number}} props Identificador del recurso y registro.
 */
export default function Acciones({ recurso, id }) {
  const { esAdmin } = useAutenticacion();
  const { eliminar } = useDatos();
  const { abrir, mostrarAviso } = useInterfaz();
  if (!esAdmin) return null;

  /** Solicita confirmación al usuario y envía la eliminación a la API. */
  const borrar = async () => {
    if (!confirm('¿Eliminar este elemento?')) return;
    const respuesta = await eliminar(recurso, id);
    mostrarAviso(respuesta.exito ? 'Eliminado ✔' : respuesta.datos?.error || 'Error');
  };

  return (
    <span className="acc solo-admin">
      <button className="boton boton-sec mini" type="button" onClick={() => abrir({ tipo: 'form', recurso, id })}>✏️ Editar</button>
      <button className="boton boton-pel mini" type="button" onClick={borrar}>🗑️ Eliminar</button>
    </span>
  );
}
