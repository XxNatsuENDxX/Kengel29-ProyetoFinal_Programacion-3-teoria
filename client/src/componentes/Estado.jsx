/**
 * @fileoverview Envoltorio condicional para estados de carga y error de datos.
 */

import { useDatos } from '../contexto/Datos.jsx';

/**
 * Muestra un indicador de carga o un mensaje de error con botón de reintento antes de dibujar `children`.
 * @param {{children: import('react').ReactNode}} props Contenido a renderizar cuando los datos están listos.
 */
export default function Estado({ children }) {
  const { estado, error, cargar } = useDatos();
  if (estado === 'cargando') return <p role="status" className="vacio">Cargando información…</p>;
  if (estado === 'error') {
    return (
      <div role="alert">
        <p className="err">{error}</p>
        <button className="boton" type="button" onClick={cargar}>Reintentar</button>
      </div>
    );
  }
  return children;
}
