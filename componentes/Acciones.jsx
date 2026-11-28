import { useAuth } from '../contexto/Auth.jsx';
import { useDatos } from '../contexto/Datos.jsx';
import { useUI } from '../contexto/UI.jsx';

// Botones Editar / Eliminar: solo se dibujan para el administrador.
export default function Acciones({ rec, id }) {
  const { esAdmin } = useAuth();
  const { eliminar } = useDatos();
  const { abrir, toast } = useUI();
  if (!esAdmin) return null;
  const borrar = async () => {
    if (!confirm('¿Eliminar este elemento?')) return;
    const r = await eliminar(rec, id);
    toast(r.ok ? 'Eliminado ✔' : r.data?.error || 'Error');
  };
  return (
    <span className="acc solo-admin">
      <button className="boton boton-sec mini" type="button" onClick={() => abrir({ tipo: 'form', rec, id })}>✏️ Editar</button>
      <button className="boton boton-pel mini" type="button" onClick={borrar}>🗑️ Eliminar</button>
    </span>
  );
}
