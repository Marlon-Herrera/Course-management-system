import { useState } from 'react';
export default function AddStudentForm({ onSubmit }: { onSubmit: (p: { name: string; email: string }) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  return (
    <div className="card space-y-2">
      <h3 className="font-bold">Añadir estudiante</h3>
      <input className="input" placeholder="Nombre" value={name} onChange={e=>setName(e.target.value)} />
      <input className="input" placeholder="email@dominio.com" value={email} onChange={e=>setEmail(e.target.value)} />
      <button className="btn" onClick={()=> onSubmit({ name, email })} disabled={!name || !email}>Agregar</button>
    </div>
  );
}
