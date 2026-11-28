import { useAuth } from '../contexto/Auth.jsx';

export default function Banner() {
  const { esAdmin, salir } = useAuth();
  if (!esAdmin) return null;
  return <div id="banner" className="solo-admin">🛠️ Modo administrador: puedes agregar, editar y eliminar. Los visitantes solo ven la información. <button className="boton" type="button" onClick={salir}>Cerrar sesión</button></div>;
}
