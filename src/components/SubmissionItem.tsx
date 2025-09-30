import { Submission } from '@/hooks/useSubmissions';

interface Props {
  submission: Submission;
}

export function SubmissionItem({ submission }: Props) {
  return (
    <div
      className="p-4 rounded-lg mb-4 border"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      <div className="flex justify-between items-center">
        <div>
          <p className="font-semibold">{submission.student_name || 'Estudiante Anónimo'}</p>
          <p className="text-sm opacity-70">
            Enviado: {new Date(submission.submitted_at).toLocaleDateString()}
          </p>
        </div>
        <a
          href={submission.file_url}
          target="_blank"
          className="text-blue-600 hover:underline"
        >
          Ver Archivo
        </a>
      </div>
    </div>
  );
}
