import Link from 'next/link';
import { Course } from '@/types';
import { useEnrollments } from '@/hooks/useEnrollments';
import { Profile } from '@/types';

interface Props {
  course: Course;
  profile: Profile | null;
}

export function CourseCard({ course, profile }: Props) {
  const isProfessor = profile?.role === 'profesor';
  const { enrolled, loading } = useEnrollments(course.id, profile);

  return (
    <div
      className="p-6 rounded-lg shadow-md border-l-4 border-green-500"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
      <p className="opacity-80 mb-4">{course.description}</p>
      <div className="flex space-x-2">
        {isProfessor ? (
          <Link
            href={`/course/${course.id}`}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition flex-1 text-center"
          >
            Gestionar Curso
          </Link>
        ) : (
          <Link
            href={enrolled ? `/course/${course.id}` : '#'}
            className={`px-4 py-2 rounded transition flex-1 text-center ${
              enrolled
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-400 text-gray-700 cursor-not-allowed'
            }`}
          >
            {loading ? 'Cargando...' : enrolled ? 'Ver Materiales' : 'No Inscrito'}
          </Link>
        )}
      </div>
    </div>
  );
}
