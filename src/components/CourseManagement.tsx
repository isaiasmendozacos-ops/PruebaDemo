import Link from 'next/link';
import { Class } from '@/types';
import { Assignment } from '@/types';

interface Props {
  courseId: string;
  classes: Class[];
  assignments: Assignment[];
}

export function CourseManagement({ courseId, classes, assignments }: Props) {
  return (
    <div className="space-y-8">
      {/* Sección Clases */}
      <div
        className="p-6 rounded-lg shadow"
        style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Clases del Curso</h3>
          <Link
            href={`/create-class?courseId=${courseId}`}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            + Agregar Clase
          </Link>
        </div>
        {classes.length === 0 ? (
          <p className="opacity-70">No hay clases. Agrega una.</p>
        ) : (
          <ul className="space-y-2">
            {classes.map((cls) => (
              <li key={cls.id} className="text-sm border-b pb-2">
                {cls.title} - {new Date(cls.date).toLocaleDateString()} ({cls.type})
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Sección Tareas */}
      <div
        className="p-6 rounded-lg shadow"
        style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Tareas del Curso</h3>
          <Link
            href={`/create-assignment?courseId=${courseId}`}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            + Agregar Tarea
          </Link>
        </div>
        {assignments.length === 0 ? (
          <p className="opacity-70">No hay tareas. Agrega una.</p>
        ) : (
          <ul className="space-y-2">
            {assignments.map((assign) => (
              <li key={assign.id} className="text-sm border-b pb-2">
                {assign.title} - Vence: {new Date(assign.due_date).toLocaleDateString()}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
