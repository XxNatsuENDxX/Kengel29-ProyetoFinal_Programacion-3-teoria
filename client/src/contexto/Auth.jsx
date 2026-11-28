/**
 * @fileoverview Contexto de autenticación de la aplicación.
 * Diferencia entre el modo visitante (solo consulta) y administrador (con token Bearer).
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useInterfaz } from './UI.jsx';

const ContextoAutenticacion = createContext(null);

/** Hook para leer el estado de sesión (`esAdmin`, `tokenSesion`) y ejecutar `entrar` o `salir`. */
export const useAutenticacion = () => useContext(ContextoAutenticacion);

/**
 * Proveedor de sesión de administrador. Persiste el token en `sessionStorage`
 * durante la vida de la pestaña y agrega la clase `es-admin` al `<body>`.
 *
 * @param {{children: import('react').ReactNode}} props Propiedades del proveedor.
 */
export function ProveedorAutenticacion({ children }) {
  const { mostrarAviso, cerrar } = useInterfaz();
  const [tokenSesion, setTokenSesion] = useState(() => {
    try { return sessionStorage.getItem('tk'); } catch { return null; }
  });

  // Habilita los controles exclusivos de administración mediante CSS en <body>.
  useEffect(() => { document.body.classList.toggle('es-admin', !!tokenSesion); }, [tokenSesion]);

  /**
   * Inicia sesión contra `POST /api/login` y guarda el token si las credenciales son válidas.
   * @param {string} usuario Nombre de usuario.
   * @param {string} clave Contraseña del administrador.
   * @returns {Promise<string | null>} Mensaje de error o `null` si el acceso fue exitoso.
   */
  const entrar = async (usuario, clave) => {
    const respuesta = await api('/login', { metodo: 'POST', cuerpo: { usuario, clave } });
    if (!respuesta.exito) return respuesta.datos?.error || 'No se pudo entrar';
    setTokenSesion(respuesta.datos.token);
    try { sessionStorage.setItem('tk', respuesta.datos.token); } catch { /* Sin acceso a sessionStorage */ }
    cerrar();
    mostrarAviso('Sesión de administrador iniciada ✔');
    return null;
  };

  /** Cierra la sesión actual, limpia el almacenamiento de sesión y notifica al usuario. */
  const salir = useCallback(() => {
    setTokenSesion(null);
    try { sessionStorage.removeItem('tk'); } catch { /* Sin acceso a sessionStorage */ }
    cerrar();
    mostrarAviso('Sesión cerrada');
  }, [cerrar, mostrarAviso]);

  return (
    <ContextoAutenticacion.Provider value={{ tokenSesion, esAdmin: !!tokenSesion, entrar, salir }}>
      {children}
    </ContextoAutenticacion.Provider>
  );
}
