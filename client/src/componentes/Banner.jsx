/**
 * @fileoverview Franja informativa visible solo cuando la sesión de administrador está activa.
 */

import { useAutenticacion } from '../contexto/Auth.jsx';

/** Muestra un aviso persistente de modo administrador con acceso directo para cerrar sesión. */
export default function Banner() {
  const { esAdmin, salir } = useAutenticacion();
  if (!esAdmin) return null;

  return (
    <div id="banner" className="solo-admin">
      🛠️ Modo administrador: puedes agregar, editar y eliminar. Los visitantes solo ven la información.
      <button className="boton" type="button" onClick={salir}>Cerrar sesión</button>
    </div>
  );
}
