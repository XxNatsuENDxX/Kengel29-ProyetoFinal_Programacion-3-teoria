import { useEffect, useRef } from 'react';

// Diálogo accesible basado en <dialog>: atrapa el foco, se cierra con Esc.
export default function Modal({ onCerrar, children }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return <dialog ref={ref} aria-labelledby="dlg-t" onClose={onCerrar}><div>{children}</div></dialog>;
}
