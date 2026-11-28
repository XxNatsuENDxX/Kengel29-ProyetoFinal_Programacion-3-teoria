/**
 * @fileoverview Componente raíz de la aplicación.
 * Envuelve el árbol en los proveedores de interfaz, autenticación y datos,
 * y configura las rutas de navegación mediante `HashRouter`.
 */

import { HashRouter, Route, Routes } from 'react-router-dom';
import { ProveedorInterfaz } from './contexto/UI.jsx';
import { ProveedorAutenticacion } from './contexto/Auth.jsx';
import { ProveedorDatos } from './contexto/Datos.jsx';
import Layout from './Layout.jsx';
import Inicio from './paginas/Inicio.jsx';
import Eventos from './paginas/Eventos.jsx';
import Seguimiento from './paginas/Seguimiento.jsx';
import Puntos from './paginas/Puntos.jsx';
import CalendarioPagina from './paginas/CalendarioPagina.jsx';

/** Define los proveedores globales y las rutas principales de la aplicación. */
export default function App() {
  return (
    <ProveedorInterfaz>
      <ProveedorAutenticacion>
        <ProveedorDatos>
          <HashRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Inicio />} />
                <Route path="eventos" element={<Eventos />} />
                <Route path="seguimiento" element={<Seguimiento />} />
                <Route path="puntos" element={<Puntos />} />
                <Route path="calendario" element={<CalendarioPagina />} />
                <Route path="*" element={<Inicio />} />
              </Route>
            </Routes>
          </HashRouter>
        </ProveedorDatos>
      </ProveedorAutenticacion>
    </ProveedorInterfaz>
  );
}
