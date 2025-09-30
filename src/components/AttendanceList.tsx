import { Attendance } from '@/hooks/useAttendances';

interface Props {
  attendances: Attendance[];
}

export function AttendanceList({ attendances }: Props) {
  return (
    <div
      className="p-6 rounded-lg shadow"
      style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
    >
      <h3 className="text-xl font-bold mb-4">Asistentes (Realtime)</h3>
      {attendances.length === 0 ? (
        <p className="opacity-70">No hay asistentes aún.</p>
      ) : (
        <ul className="space-y-2">
          {attendances.map((att) => (
            <li
              key={att.id}
              className="flex justify-between items-center p-2 rounded"
              style={{ backgroundColor: 'rgba(0,0,0,0.05)' }}
            >
              <span>
                {att.student_name} - {new Date(att.timestamp).toLocaleTimeString()}
              </span>
              <span
                className={`px-2 py-1 text-xs rounded ${
                  att.status === 'presente'
                    ? 'bg-green-200 text-green-800'
                    : 'bg-red-200 text-red-800'
                }`}
              >
                {att.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
