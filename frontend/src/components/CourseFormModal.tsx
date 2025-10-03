import React, { useState } from 'react';

type Props = {
  initial?: { name?: string; description?: string; maxStudents?: number } | null;
  onSubmit: (payload: { name: string; description?: string; maxStudents: number }) => void;
  onClose: () => void;
};

export default function CourseFormModal({ initial, onSubmit, onClose }: Props) {
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [maxStudents, setMaxStudents] = useState(initial?.maxStudents || 10);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
      <div className="card w-full max-w-lg">
        <h2 className="text-lg font-bold mb-4">{initial ? 'Actualizar curso' : 'Crear curso'}</h2>
        <div className="space-y-3">
          <label className="label">Nombre</label>
          <input className="input" value={name} onChange={e=>setName(e.target.value)} />
          <label className="label">Descripción</label>
          <textarea className="input" value={description} onChange={e=>setDescription(e.target.value)} />
          <label className="label">Cupo máximo</label>
          <input type="number" className="input" value={maxStudents} onChange={e=>setMaxStudents(parseInt(e.target.value||'0'))} />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn" onClick={() => onSubmit({ name, description, maxStudents })}>{initial ? 'Actualizar' : 'Crear'}</button>
          <button className="btn-danger" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}
