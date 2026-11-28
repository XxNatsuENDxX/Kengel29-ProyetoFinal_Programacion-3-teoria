/**
 * @fileoverview Sección decorativa animada con el encuentro de dos logotipos y partículas.
 */

/** Coordenadas finales `(desplazamientoX, desplazamientoY)` en píxeles para cada chispa. */
const CHISPAS = [[-130, -70], [130, -70], [-80, -100], [80, -100], [0, -110], [-170, -20], [170, -20], [-50, -60], [50, -60], [-110, 10], [110, 10]];

/** Animación visual de cierre previa al pie de página (oculta a lectores de pantalla). */
export default function Choque() {
  return (
    <section className="choque" aria-hidden="true">
      <p className="tit">¡Cosecha Ruta!</p>
      <img className="lg lg-i" src="/imagenes/logo.png" alt="" width="60" height="76" />
      <img className="lg lg-d" src="/imagenes/logo.png" alt="" width="60" height="76" />
      <span className="anillo" />
      {CHISPAS.map(([desplazamientoX, desplazamientoY]) => (
        <span
          key={`${desplazamientoX}${desplazamientoY}`}
          className="sp"
          style={{ '--x': desplazamientoX + 'px', '--y': desplazamientoY + 'px' }}
        />
      ))}
    </section>
  );
}
