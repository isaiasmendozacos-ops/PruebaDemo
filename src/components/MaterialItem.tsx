import { CourseMaterial } from '@/hooks/useCourseMaterials';

interface Props {
  material: CourseMaterial;
}

export function MaterialItem({ material }: Props) {
  return (
    <div
      className="p-4 rounded-lg shadow-md border-l-4 border-indigo-500 mb-4"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      <h4 className="text-lg font-semibold mb-1">{material.title}</h4>
      <p className="opacity-80 mb-3">{material.description}</p>
      <a
        href={material.file_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition"
      >
        Descargar Material
      </a>
    </div>
  );
}
