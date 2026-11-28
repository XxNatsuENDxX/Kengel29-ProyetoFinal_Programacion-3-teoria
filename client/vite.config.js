/**
 * @fileoverview Configuración de Vite para el cliente React.
 * Habilita el plugin oficial de React y redirige las solicitudes `/api` hacia el servidor
 * Express en el puerto 3000 durante el desarrollo local (`npm run dev`).
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:3000' } }
});
