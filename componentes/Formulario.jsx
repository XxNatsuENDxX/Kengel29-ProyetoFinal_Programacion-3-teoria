import { useState } from 'react';
import { useDatos } from '../contexto/Datos.jsx';
import { useUI } from '../contexto/UI.jsx';
import { ESQUEMAS, ETQ, MESES, validarFormulario } from '../utilidades.js';

// Formulario reutilizable: se construye a partir del esquema del recurso (eventos, cultivos o alertas).
function Campo({ def, valor, onCambio, zonas }) {
  const { k, tipo } = def;
  if (tipo === 'area') return <textarea name={k} value={valor} onChange={e => onCambio(k, e.target.value)} required />;
  const opciones = tipo === 'zona' ? zonas.map(z => [z.id, z.nombre])
    : tipo === 'mes' ? MESES.map((m, i) => [i + 1, m])
    : tipo === 'estado' ? Object.entries(ETQ) : null;
  if (!opciones) return <input name={k} value={valor} onChange={e => onCambio(k, e.target.value)} required />;
  const numerico = tipo === 'zona' || tipo === 'mes';
  return (
    <select name={k} value={valor} onChange={e => onCambio(k, numerico && e.target.value !== '' ? Number(e.target.value) : e.target.value)} required>
      <option value="">Elige…</option>
      {opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  );
}

export default function Formulario({ rec, id }) {
  const { zonas, guardar, cultivos, eventos, alertas } = useDatos();
  const { abrir, cerrar, toast } = useUI();
  const esquema = ESQUEMAS[rec];
  const existente = id ? { cultivos, eventos, alertas }[rec].find(x => x.id === Number(id)) : null;
  const [v, setV] = useState(() => Object.fromEntries(esquema.campos.map(c => [c.k, existente?.[c.k] ?? ''])));
  const [errores, setErrores] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const cambiar = (k, val) => setV(p => ({ ...p, [k]: val }));

  const enviar = async ev => {
    ev.preventDefault();
    const local = validarFormulario(rec, v);
    if (local.length) return setErrores(local);
    const cuerpo = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? x.trim() : x]));
    setEnviando(true);
    const r = await guardar(rec, id, cuerpo);
    setEnviando(false);
    if (!r.ok) return setErrores(r.data?.detalles || [r.data?.error || 'No se pudo guardar']);
    toast('Guardado ✔');
    rec === 'alertas' ? abrir({ tipo: 'vial' }) : cerrar();
  };

  return (
    <>
      <h2 id="dlg-t">{id ? 'Editar' : 'Nuevo'} {esquema.nombre}</h2>
      <form onSubmit={enviar} noValidate>
        {esquema.campos.map(def => <label key={def.k}>{def.etiqueta}<Campo def={def} valor={v[def.k]} onCambio={cambiar} zonas={zonas} /></label>)}
        <p className="err" role="alert">{errores.join(' · ')}</p>
        <div className="botones">
          <button className="boton" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</button>
          <button className="boton boton-sec" type="button" onClick={cerrar}>Cancelar</button>
        </div>
      </form>
    </>
  );
}
