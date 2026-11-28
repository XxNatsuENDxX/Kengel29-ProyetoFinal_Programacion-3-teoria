/**
 * @fileoverview Encabezado superior con el logotipo y el control de sesión.
 */

import { useAutenticacion } from '../contexto/Auth.jsx';
import { useInterfaz } from '../contexto/UI.jsx';

/** Muestra el logotipo de Cosecha Ruta, el rol actual y el botón de acceso/salida de administrador. */
export default function Encabezado() {
  const { esAdmin, salir } = useAutenticacion();
  const { abrir } = useInterfaz();

  return (
    <header id="encabezado">
      <div className="fila">
        <a href="#/" className="marca">
          <img src="/imagenes/logo.png" alt="Cosecha Ruta, rastreando la cosecha. Logo con una gota verde, un camino azul, una montaña y un tomate" width="119" height="150" />
        </a>
        <div className="acciones">
          <span className="chip">{esAdmin ? '🛠️ Administrador' : '👁️ Visitante'}</span>
          <button
            className="boton boton-sec mini"
            type="button"
            onClick={() => (esAdmin ? salir() : abrir({ tipo: 'login' }))}
          >
            {esAdmin ? 'Cerrar sesión' : '🔑 Acceso administrador'}
          </button>
        </div>
      </div>
    </header>
  );
}
