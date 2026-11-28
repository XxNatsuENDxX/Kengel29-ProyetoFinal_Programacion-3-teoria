/**
 * @fileoverview Contenedor modal accesible basado en el elemento nativo `<dialog>`.
 */

import { useEffect, useRef } from 'react';

/**
 * Abre un diálogo nativo modal (atrapa el foco y permite cerrar con la tecla Escape).
 * @param {{onCerrar: () => void, children: import('react').ReactNode}} props
 */
export default function Modal({ onCerrar, children }) {
  const referenciaDialogo = useRef(null);

  useEffect(() => {
    const elementoDialogo = referenciaDialogo.current;
    if (elementoDialogo && !elementoDialogo.open) elementoDialogo.showModal();
  }, []);

  return (
    <dialog ref={referenciaDialogo} aria-labelledby="dlg-t" onClose={onCerrar}>
      <div>{children}</div>
    </dialog>
  );
}
