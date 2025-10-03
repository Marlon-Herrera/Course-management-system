import { Outlet, Link } from 'react-router-dom';

export default function App() {
  return (
    <div>
      <nav className="bg-white shadow p-4 flex justify-between">
        <div className="font-bold">Course Manager</div>
        <Link className="text-blue-600" to="/course">Curso</Link>
      </nav>
      <main className="max-w-4xl mx-auto p-4">
        <Outlet />
      </main>
    </div>
  )
}
