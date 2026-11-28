import { NavLink } from 'react-router-dom';

const ENLACES = [['/', '🏠 Inicio'], ['/eventos', '🎉 Eventos'], ['/seguimiento', '🗺️ Seguimiento'], ['/puntos', '🌾 Puntos de cosecha'], ['/calendario', '📅 Calendario']];

// NavLink marca aria-current="page" automáticamente en la ruta activa.
export default function Menu() {
  return (
    <nav className="menu" aria-label="Navegación principal"><ul>
      {ENLACES.map(([a, t]) => <li key={a}><NavLink to={a} end={a === '/'}>{t}</NavLink></li>)}
    </ul></nav>
  );
}
