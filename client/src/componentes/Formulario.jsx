/**
 * @fileoverview Formulario dinámico reutilizable para crear o editar eventos, cultivos y alertas viales.
 */

import { useState } from 'react';
import { useDatos } from '../contexto/Datos.jsx';
import { useInterfaz } from '../contexto/UI.jsx';
import { ESQUEMAS, ETQ, MESES, validarFormulario } from '../utilidades.js';

/**
 * Dibuja un control de entrada acorde al tipo definido en el esquema (`texto`, `area`, `zona`, `mes`, `estado`).
 * @param {{definicion: {clave: string, etiqueta: string, tipo: string}, valor: string|number, alCambiar: Function, zonas: Array}} props
 */
function Campo({ definicion, valor, alCambiar, zonas }) {
  const { clave, tipo } = definicion;
  if (tipo === 'area') {
    return <textarea name={clave} value={valor} onChange={evento => alCambiar(clave, evento.target.value)} required />;
  }

  const opciones = tipo === 'zona' ? zonas.map(zona => [zona.id, zona.nombre])
    : tipo === 'mes' ? MESES.map((mes, indice) => [indice + 1, mes])
    : tipo === 'estado' ? Object.entries(ETQ) : null;

  if (!opciones) {
    return <input name={clave} value={valor} onChange={evento => alCambiar(clave, evento.target.value)} required />;
  }

  const esNumerico = tipo === 'zona' || tipo === 'mes';
  return (
    <select
      name={clave}
      value={valor}
      onChange={evento => alCambiar(clave, esNumerico && evento.target.value !== '' ? Number(evento.target.value) : evento.target.value)}
      required
    >
      <option value="">Elige…</option>
      {opciones.map(([valorOpcion, textoOpcion]) => (
        <option key={valorOpcion} value={valorOpcion}>{textoOpcion}</option>
      ))}
    </select>
  );
}

/**
 * Formulario modal que construye sus campos a partir de `ESQUEMAS[recurso]`.
 * Si recibe `id`, precarga el registro existente y realiza `PATCH`; si no, crea uno nuevo con `POST`.
 *
 * @param {{recurso: 'eventos'|'cultivos'|'alertas', id?: number}} props Recurso y registro opcional a editar.
 */
export default function Formulario({ recurso, id }) {
  const { zonas, guardar, cultivos, eventos, alertas } = useDatos();
  const { abrir, cerrar, mostrarAviso } = useInterfaz();
  const esquema = ESQUEMAS[recurso];
  const existente = id ? { cultivos, eventos, alertas }[recurso].find(elemento => elemento.id === Number(id)) : null;

  const [valores, setValores] = useState(() =>
    Object.fromEntries(esquema.campos.map(campo => [campo.clave, existente?.[campo.clave] ?? '']))
  );
  const [errores, setErrores] = useState([]);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (clave, nuevoValor) => setValores(previos => ({ ...previos, [clave]: nuevoValor }));

  /** Valida en el cliente, recorta textos, envía a la API y muestra errores o confirmación. */
  const enviar = async evento => {
    evento.preventDefault();
    const erroresLocales = validarFormulario(recurso, valores);
    if (erroresLocales.length) return setErrores(erroresLocales);

    const cuerpo = Object.fromEntries(
      Object.entries(valores).map(([clave, valor]) => [clave, typeof valor === 'string' ? valor.trim() : valor])
    );
    setEnviando(true);
    const respuesta = await guardar(recurso, id, cuerpo);
    setEnviando(false);

    if (!respuesta.exito) {
      return setErrores(respuesta.datos?.detalles || [respuesta.datos?.error || 'No se pudo guardar']);
    }
    mostrarAviso('Guardado ✔');
    // Tras guardar una alerta vial regresa automáticamente al panel de carreteras.
    recurso === 'alertas' ? abrir({ tipo: 'vial' }) : cerrar();
  };

  return (
    <>
      <h2 id="dlg-t">{id ? 'Editar' : 'Nuevo'} {esquema.nombre}</h2>
      <form onSubmit={enviar} noValidate>
        {esquema.campos.map(definicion => (
          <label key={definicion.clave}>
            {definicion.etiqueta}
            <Campo definicion={definicion} valor={valores[definicion.clave]} alCambiar={cambiar} zonas={zonas} />
          </label>
        ))}
        <p className="err" role="alert">{errores.join(' · ')}</p>
        <div className="botones">
          <button className="boton" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</button>
          <button className="boton boton-sec" type="button" onClick={cerrar}>Cancelar</button>
        </div>
      </form>
    </>
  );
}
