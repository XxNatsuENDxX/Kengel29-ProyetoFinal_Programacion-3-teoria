import { useAuth } from '../contexto/Auth.jsx';
import { useUI } from '../contexto/UI.jsx';

export default function Encabezado() {
  const { esAdmin, salir } = useAuth();
  const { abrir } = useUI();
  return (
    <header id="encabezado"><div className="fila">
      <a href="#/" className="marca"><img src="/imagenes/logo.png" alt="Cosecha Ruta, rastreando la cosecha. Logo con una gota verde, un camino azul, una montaña y un tomate" width="119" height="150" /></a>
      <div className="acciones">
        <span className="chip">{esAdmin ? '🛠️ Administrador' : '👁️ Visitante'}</span>
        <button className="boton boton-sec mini" type="button" onClick={() => (esAdmin ? salir() : abrir({ tipo: 'login' }))}>{esAdmin ? 'Cerrar sesión' : '🔑 Acceso administrador'}</button>
      </div>
    </div></header>
  );
}
