import Link from 'next/link';
import { Class } from '@/types';

interface Props {
  classItem: Class;
}

export function ClassCard({ classItem }: Props) {
  return (
    <div
      className="p-6 rounded-lg shadow-md border-l-4 border-blue-500"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      <h3 className="text-xl font-semibold mb-2">{classItem.title}</h3>
      <p className="opacity-80 mb-2">{classItem.description}</p>
      <p className="text-sm opacity-70 mb-4">
        Fecha: {new Date(classItem.date).toLocaleString()}
      </p>
      <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
        {classItem.type}
      </span>
      <Link
        href={`/class/${classItem.id}`}
        className="block mt-4 w-full text-center bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
      >
        {classItem.type === 'virtual' ? 'Unirse a Videollamada' : 'Check-in Presencial'}
      </Link>
    </div>
  );
}
