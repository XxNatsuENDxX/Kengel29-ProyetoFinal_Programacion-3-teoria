/**
 * @fileoverview Pie de página con información del proyecto, integrantes y enlace para volver arriba.
 */

/** Lista de integrantes del proyecto con sus matrículas. */
const INTEGRANTES = [
  ['Kendri Tatis', '100263465'],
  ['Rodolfo Starlyn Espinal Hilario', '100100513'],
  ['Aneudy de la Cruz', '100465614'],
  ['César Adrián Aybar Montes De Oca', '100692670']
];

/** Pie de página global de la aplicación. */
export default function Pie() {
  const arriba = evento => {
    evento.preventDefault();
    window.scrollTo({ top: 0 });
    document.getElementById('contenido')?.focus();
  };

  return (
    <footer>
      <p style={{ fontWeight: 700 }}>Cosecha Ruta · Región Valdesia, República Dominicana</p>
      <p style={{ fontSize: '.9rem' }}>Proyecto Integrador - React + API REST Node.js &amp; Express</p>
      <div className="su">
        {INTEGRANTES.map(([nombre, matricula]) => (
          <div key={matricula}>{nombre}<br /><small>Mat: {matricula}</small></div>
        ))}
      </div>
      <p><a href="#contenido" onClick={arriba}>Volver arriba</a></p>
    </footer>
  );
}
