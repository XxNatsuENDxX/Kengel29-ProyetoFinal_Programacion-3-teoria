import { useDatos } from '../contexto/Datos.jsx';

// Envuelve el contenido de una página: muestra "cargando" o el error con botón de reintento.
export default function Estado({ children }) {
  const { estado, error, cargar } = useDatos();
  if (estado === 'cargando') return <p role="status" className="vacio">Cargando información…</p>;
  if (estado === 'error') return <div role="alert"><p className="err">{error}</p><button className="boton" type="button" onClick={cargar}>Reintentar</button></div>;
  return children;
}
