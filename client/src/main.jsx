/**
 * @fileoverview Punto de entrada de la interfaz React.
 * Monta el componente raíz `<App />` dentro del elemento `#root` con estilos globales.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './estilos.css';

const elementoRaiz = document.getElementById('root');
createRoot(elementoRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>
);
