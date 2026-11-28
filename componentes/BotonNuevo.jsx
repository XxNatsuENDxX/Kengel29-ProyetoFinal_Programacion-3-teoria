import { useAuth } from '../contexto/Auth.jsx';
import { useUI } from '../contexto/UI.jsx';

export default function BotonNuevo({ rec, texto }) {
  const { esAdmin } = useAuth();
  const { abrir } = useUI();
  if (!esAdmin) return null;
  return <button className="boton solo-admin" type="button" onClick={() => abrir({ tipo: 'form', rec })}>＋ {texto}</button>;
}
