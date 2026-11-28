/**
 * @fileoverview Barra de navegación principal fija en la parte superior.
 */

import { NavLink } from 'react-router-dom';

/** Rutas principales mostradas en el menú de navegación. */
const ENLACES = [
  ['/', '🏠 Inicio'],
  ['/eventos', '🎉 Eventos'],
  ['/seguimiento', '🗺️ Seguimiento'],
  ['/puntos', '🌾 Puntos de cosecha'],
  ['/calendario', '📅 Calendario']
];

/** Menú accesible; `NavLink` aplica automáticamente `aria-current="page"` en la ruta activa. */
export default function Menu() {
  return (
    <nav className="menu" aria-label="Navegación principal">
      <ul>
        {ENLACES.map(([ruta, texto]) => (
          <li key={ruta}><NavLink to={ruta} end={ruta === '/'}>{texto}</NavLink></li>
        ))}
      </ul>
    </nav>
  );
}
