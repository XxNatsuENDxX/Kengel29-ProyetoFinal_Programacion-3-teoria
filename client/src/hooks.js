/**
 * @fileoverview Hooks personalizados compartidos en el cliente React.
 */

import { useCallback, useEffect, useRef } from 'react';
import { api } from './api.js';
import { useAutenticacion } from './contexto/Auth.jsx';

/**
 * Devuelve una función estable para invocar la API adjuntando el token vigente.
 * Si el servidor responde `401` mientras había una sesión activa (p. ej. tras reiniciar el servidor),
 * cierra automáticamente la sesión en el cliente.
 *
 * @returns {(ruta: string, opciones?: {metodo?: string, cuerpo?: unknown}) => Promise<{exito: boolean, estado: number, datos: any}>}
 */
export function useApi() {
  const { tokenSesion, salir } = useAutenticacion();
  const referenciaToken = useRef(tokenSesion);
  referenciaToken.current = tokenSesion;

  return useCallback(async (ruta, opciones = {}) => {
    const respuesta = await api(ruta, { ...opciones, token: referenciaToken.current });
    if (respuesta.estado === 401 && referenciaToken.current) salir();
    return respuesta;
  }, [salir]);
}

/**
 * Actualiza el título de la pestaña del navegador según la página activa
 * para mejorar la accesibilidad y la orientación del usuario.
 *
 * @param {string} titulo Título descriptivo de la vista actual.
 */
export function useTitulo(titulo) {
  useEffect(() => { document.title = titulo + ' | Cosecha Ruta'; }, [titulo]);
}
