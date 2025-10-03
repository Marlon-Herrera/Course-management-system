import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import Gauge from '../components/Gauge';
import StudentList from '../components/StudentList';
import AddStudentForm from '../components/AddStudentForm';
import CourseFormModal from '../components/CourseFormModal';

export default function CoursePage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const courseQ = useQuery({
    queryKey: ['course'],
    queryFn: async () => {
      const { data } = await api.get('/course');
      return data;
    },
    retry: false
  });

  const createCourse = useMutation({
    mutationFn: async (payload: { name: string; description?: string; maxStudents: number }) => {
      const { data } = await api.post('/course', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['course'] }),
    onError: (e: any) => setError(e?.response?.data?.message || 'Error al crear curso'),
  });

  const updateCourse = useMutation({
    mutationFn: async (payload: { name?: string; description?: string; maxStudents?: number }) => {
      const { data } = await api.patch('/course', payload);
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['course'] }); setModalOpen(false); },
    onError: (e: any) => setError(e?.response?.data?.message || 'Error al actualizar curso'),
  });

  const deleteCourse = useMutation({
    mutationFn: async () => { await api.delete('/course'); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['course'] }),
    onError: (e: any) => setError(e?.response?.data?.message || 'Error al eliminar curso'),
  });

  const addStudent = useMutation({
    mutationFn: async (payload: { name: string; email: string }) => {
      const { data } = await api.post('/course/students', payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['course'] }),
    onError: (e: any) => setError(e?.response?.data?.message || 'Error al añadir estudiante'),
  });

  const deleteStudent = useMutation({
    mutationFn: async (id: string) => { await api.delete(`/course/students/${id}`); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['course'] }),
    onError: (e: any) => setError(e?.response?.data?.message || 'Error al eliminar estudiante'),
  });

  const students = useMemo(() => courseQ.data?.students ?? [], [courseQ.data?.students]);

  useEffect(() => {
    if (error) {
      const t = setTimeout(()=> setError(null), 3500);
      return () => clearTimeout(t);
    }
  }, [error]);

  if (courseQ.isLoading) return <div className="flex justify-center p-10"><Spinner/></div>;

  const exists = !!courseQ.data?.id;

  return (
    <div className="space-y-6">
      {error && <div className="p-3 rounded-xl bg-red-100 text-red-700">{error}</div>}

      <div className="card">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{courseQ.data?.name || 'Sin curso'}</h1>
            <p className="text-gray-600">{courseQ.data?.description || 'Crea un curso para empezar.'}</p>
            <div className="text-sm text-gray-500 mt-1">Cupo máximo: {courseQ.data?.maxStudents ?? '-'}</div>
          </div>
          <div className="flex gap-2">
            {exists ? (
              <>
                <button className="btn" onClick={()=> setModalOpen(true)}>Actualizar</button>
                <button className="btn-danger" onClick={()=> deleteCourse.mutate()}>Eliminar</button>
              </>
            ) : (
              <button className="btn" onClick={()=> setModalOpen(true)}>Crear curso</button>
            )}
          </div>
        </div>
        <div className="mt-4">
          <Gauge percent={courseQ.data?.diversityIndex ?? 0} meta={courseQ.data?.diversityMeta} />
        </div>
      </div>

      {exists && (
        <div className="grid md:grid-cols-2 gap-4">
          <StudentList students={students} onDelete={(id)=> deleteStudent.mutate(id)} />
          <AddStudentForm onSubmit={(p)=> addStudent.mutate(p)} />
        </div>
      )}

      {modalOpen && (
        <CourseFormModal
          initial={exists ? { name: courseQ.data.name, description: courseQ.data.description, maxStudents: courseQ.data.maxStudents } : null}
          onSubmit={(p)=> exists ? updateCourse.mutate(p) : createCourse.mutate(p as any)}
          onClose={()=> setModalOpen(false)}
        />
      )}
    </div>
  );
}
