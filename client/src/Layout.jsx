/**
 * @fileoverview Marco común de todas las páginas de la aplicación.
 * Renderiza encabezado, menú, banner de admin, carretera animada, contenido de la ruta,
 * animación de cierre, pie de página, diálogos modales, selector de tema y avisos.
 */

import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useInterfaz } from './contexto/UI.jsx';
import Banner from './componentes/Banner.jsx';
import Carretera from './componentes/Carretera.jsx';
import Choque from './componentes/Choque.jsx';
import Dialogos from './componentes/Dialogos.jsx';
import Encabezado from './componentes/Encabezado.jsx';
import Menu from './componentes/Menu.jsx';
import Pie from './componentes/Pie.jsx';

/** Plantilla compartida; cada ruta hija se dibuja dentro de `<Outlet />`. */
export default function Layout() {
  const { aviso, tema, alternarTema } = useInterfaz();
  const { pathname: rutaActual } = useLocation();

  // Al cambiar de ruta, desplaza la ventana al inicio de la página.
  useEffect(() => { window.scrollTo({ top: 0 }); }, [rutaActual]);

  /** Mueve el foco al contenido principal para facilitar la navegación con teclado. */
  const saltar = evento => {
    evento.preventDefault();
    const contenidoPrincipal = document.getElementById('contenido');
    contenidoPrincipal.focus();
    contenidoPrincipal.scrollIntoView();
  };

  return (
    <>
      <a className="salto" href="#contenido" onClick={saltar}>Saltar al contenido principal</a>
      <Encabezado />
      <Menu />
      <Banner />
      <Carretera />
      <main id="contenido" tabIndex={-1} key={rutaActual}><Outlet /></main>
      <Choque />
      <Pie />
      <Dialogos />
      <button id="tema" type="button" onClick={alternarTema}>
        {tema === 'dark' ? '☀️ Modo claro' : '🌙 Modo oscuro'}
      </button>
      <div id="toast" role="status" style={{ display: aviso ? 'block' : 'none' }}>{aviso}</div>
    </>
  );
}
