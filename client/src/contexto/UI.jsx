/**
 * @fileoverview Contexto global de interfaz de usuario: controla el diálogo activo,
 * los avisos temporales en pantalla y el tema claro/oscuro.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ContextoInterfaz = createContext(null);

/** Hook para acceder al estado y acciones de interfaz desde cualquier componente. */
export const useInterfaz = () => useContext(ContextoInterfaz);

/**
 * Proveedor de estado visual compartido en toda la aplicación.
 * Nota: los valores `'dark'` y `'light'` del atributo `data-theme` se conservan porque
 * coinciden con el selector CSS `[data-theme=dark]` y con las preferencias guardadas en `localStorage`.
 *
 * @param {{children: import('react').ReactNode}} props Propiedades del proveedor.
 */
export function ProveedorInterfaz({ children }) {
  // null | { tipo: 'login' | 'vial' | 'form', recurso?, id? }
  const [dialogo, setDialogo] = useState(null);
  const [aviso, setAviso] = useState('');
  const [tema, setTema] = useState(() => document.documentElement.dataset.theme || 'light');

  const abrir = useCallback(configuracion => setDialogo(configuracion), []);
  const cerrar = useCallback(() => setDialogo(null), []);
  const mostrarAviso = useCallback(mensaje => setAviso(mensaje), []);

  // Oculta automáticamente el aviso flotante tras 2.8 segundos.
  useEffect(() => {
    if (!aviso) return;
    const temporizador = setTimeout(() => setAviso(''), 2800);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  // Sincroniza el atributo data-theme del elemento raíz <html> con el estado actual.
  useEffect(() => { document.documentElement.dataset.theme = tema; }, [tema]);

  /** Alterna entre tema oscuro y claro y persiste la preferencia en `localStorage`. */
  const alternarTema = () => {
    const nuevoTema = tema === 'dark' ? 'light' : 'dark';
    setTema(nuevoTema);
    try { localStorage.setItem('tema', nuevoTema); } catch { /* Almacenamiento local no disponible */ }
  };

  return (
    <ContextoInterfaz.Provider value={{ dialogo, abrir, cerrar, aviso, mostrarAviso, tema, alternarTema }}>
      {children}
    </ContextoInterfaz.Provider>
  );
}
