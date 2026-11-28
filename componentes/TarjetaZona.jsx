import { useDatos } from '../contexto/Datos.jsx';
import { useUI } from '../contexto/UI.jsx';
import { ETQ } from '../utilidades.js';

export default function TarjetaZona({ zona: z }) {
  const { alertas } = useDatos();
  const { abrir } = useUI();
  const propias = alertas.filter(a => a.zonaId === z.id);
  return (
    <article className={`card z${z.id}`}>
      <h3>{z.nombre}</h3>
      <p><strong>Cultivos:</strong> {z.cultivos}.</p>
      <p><strong>Comunidades:</strong> {z.comunidades}.</p>
      <p><strong>Acceso:</strong> {z.acceso}.</p>
      <p style={{ margin: 0 }}><strong>Carreteras:</strong><br />
        {propias.length ? propias.map(a => <button key={a.id} className={`est e-${a.estado}`} type="button" onClick={() => abrir({ tipo: 'vial' })}>{ETQ[a.estado]} · {a.via}</button>) : ' sin reportes'}
      </p>
    </article>
  );
}
