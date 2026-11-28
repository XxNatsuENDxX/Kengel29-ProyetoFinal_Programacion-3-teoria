/**
 * @fileoverview Formulario modal de inicio de sesión para administradores.
 */

import { useState } from 'react';
import { useAutenticacion } from '../contexto/Auth.jsx';
import { useInterfaz } from '../contexto/UI.jsx';

/** Solicita usuario y contraseña y los envía al contexto de autenticación. */
export default function Login() {
  const { entrar } = useAutenticacion();
  const { cerrar } = useInterfaz();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');

  const enviar = async evento => {
    evento.preventDefault();
    setError((await entrar(usuario.trim(), clave)) || '');
  };

  return (
    <>
      <h2 id="dlg-t">🔑 Acceso de administrador</h2>
      <p>Solo el administrador puede agregar, editar o eliminar información.</p>
      <form onSubmit={enviar}>
        <label>
          Usuario
          <input name="usuario" autoComplete="username" value={usuario} onChange={evento => setUsuario(evento.target.value)} required />
        </label>
        <label>
          Clave
          <input name="clave" type="password" autoComplete="current-password" value={clave} onChange={evento => setClave(evento.target.value)} required />
        </label>
        <p className="err" role="alert">{error}</p>
        <p style={{ fontSize: '.9rem' }}>Demostración del proyecto: <strong>admin</strong> / <strong>valdesia2026</strong></p>
        <div className="botones">
          <button className="boton">Entrar</button>
          <button className="boton boton-sec" type="button" onClick={cerrar}>Cancelar</button>
        </div>
      </form>
    </>
  );
}
