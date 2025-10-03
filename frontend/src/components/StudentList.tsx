type S = { id: string; name: string; email: string };
export default function StudentList({ students, onDelete }: { students: S[]; onDelete: (id: string)=>void }) {
  return (
    <ul className="card divide-y">
      {students.map((s) => (
        <li key={s.id} className="flex justify-between items-center py-2">
          <div>
            <div className="font-medium">{s.name}</div>
            <div className="text-sm text-gray-600">{s.email}</div>
          </div>
          <button className="btn-danger" onClick={() => onDelete(s.id)}>Eliminar</button>
        </li>
      ))}
    </ul>
  );
}
