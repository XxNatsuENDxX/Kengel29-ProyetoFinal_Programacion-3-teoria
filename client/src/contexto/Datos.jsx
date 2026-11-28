/**
 * @fileoverview Contexto de datos de la aplicación.
 * Sincroniza zonas, cultivos, eventos y alertas con la API REST y ofrece
 * operaciones de carga, guardado y eliminación.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useApi } from '../hooks.js';

const ContextoDatos = createContext(null);

/** Hook para consumir los listados y mutaciones del dominio desde cualquier vista. */
export const useDatos = () => useContext(ContextoDatos);

/** Recursos expuestos por la API REST que alimentan la aplicación. */
const RECURSOS = ['zonas', 'cultivos', 'eventos', 'alertas'];

/**
 * Proveedor de datos del servidor.
 * Implementa el flujo: Usuario → React → API REST → datos → respuesta → actualización de la interfaz.
 *
 * @param {{children: import('react').ReactNode}} props Propiedades del proveedor.
 */
export function ProveedorDatos({ children }) {
  const llamar = useApi();
  const [datos, setDatos] = useState({ zonas: [], cultivos: [], eventos: [], alertas: [] });
  const [estado, setEstado] = useState('cargando'); // 'cargando' | 'ok' | 'error'
  const [error, setError] = useState('');

  /** Carga en paralelo los cuatro recursos desde el backend. */
  const cargar = useCallback(async () => {
    const respuestas = await Promise.all(RECURSOS.map(recurso => llamar('/' + recurso)));
    const fallo = respuestas.find(respuesta => !respuesta.exito);
    if (fallo) {
      setError(fallo.datos?.error || 'Error al cargar los datos');
      setEstado('error');
      return;
    }
    setDatos(Object.fromEntries(RECURSOS.map((nombreRecurso, indice) => [nombreRecurso, respuestas[indice].datos.datos])));
    setEstado('ok');
  }, [llamar]);

  useEffect(() => { cargar(); }, [cargar]);

  /**
   * Crea un elemento nuevo (sin `id`, `POST`) o actualiza uno existente (con `id`, `PATCH`).
   * Si tiene éxito recarga los datos; siempre devuelve la respuesta para mostrar posibles errores.
   */
  const guardar = async (recurso, id, cuerpo) => {
    const respuesta = await llamar(id ? `/${recurso}/${id}` : `/${recurso}`, {
      metodo: id ? 'PATCH' : 'POST',
      cuerpo
    });
    if (respuesta.exito) await cargar();
    return respuesta;
  };

  /** Elimina un elemento por recurso e `id` (`DELETE`) y recarga las listas si la API responde éxito. */
  const eliminar = async (recurso, id) => {
    const respuesta = await llamar(`/${recurso}/${id}`, { metodo: 'DELETE' });
    if (respuesta.exito) await cargar();
    return respuesta;
  };

  /** Busca el nombre legible de una zona a partir de su `id`. */
  const nombreZona = id => datos.zonas.find(zona => zona.id === id)?.nombre || '';

  return (
    <ContextoDatos.Provider value={{ ...datos, estado, error, cargar, guardar, eliminar, nombreZona }}>
      {children}
    </ContextoDatos.Provider>
  );
}
