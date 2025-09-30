import Link from 'next/link';
import { Assignment } from '@/types';
import { Profile } from '@/types';

interface Props {
  assignment: Assignment;
  profile: Profile | null;
}

export function AssignmentCard({ assignment, profile }: Props) {
  const isProfessor = profile?.role === 'profesor';

  return (
    <div
      className="p-6 rounded-lg shadow-md border-l-4 border-purple-500 relative"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      <h3 className="text-xl font-semibold mb-2">{assignment.title}</h3>
      <p className="opacity-80 mb-2">{assignment.description}</p>
      <p className="text-sm opacity-70 mb-4">
        Vence: {new Date(assignment.due_date).toLocaleDateString('es-ES')}
      </p>
      {isProfessor ? (
        <Link
          href={`/assignment/${assignment.id}/grade`}
          className="inline-block bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition"
        >
          Calificar Envíos
        </Link>
      ) : (
        <Link
          href={`/assignment/${assignment.id}/submit`}
          className="inline-block bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 transition"
        >
          Subir Envío
        </Link>
      )}
    </div>
  );
}
