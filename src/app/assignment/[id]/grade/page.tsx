'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useSubmissions } from '@/hooks/useSubmissions';
import { SubmissionItem } from '@/components/SubmissionItem';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';
import Link from 'next/link';  // ¡Import agregada aquí!

export default function GradeAssignmentPage() {
  const params = useParams();
  const assignmentId = params.id as string;
  const { profile, loading: authLoading } = useAuth();
  const { submissions, loading: submissionsLoading } = useSubmissions(assignmentId, profile as Profile | null);
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [gradingSubmissionId, setGradingSubmissionId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [gradingError, setGradingError] = useState('');
  const [success, setSuccess] = useState(false);  // Para toast simple
  const router = useRouter();

  // Redirect si no prof o no acceso
  useEffect(() => {
    if (!authLoading && profile?.role !== 'profesor') {
      router.push('/professor-dashboard');
    } else if (profile && assignmentId) {
      // Check ownership y título
      supabase
        .from('assignments')
        .select('title, course_id')
        .eq('id', assignmentId)
        .single()
        .then(({ data, error }) => {
          if (error || !data) {
            router.push('/professor-dashboard');
          } else {
            setAssignmentTitle(data.title);
            // Check course ownership
            supabase
              .from('courses')
              .select('prof_id')
              .eq('id', data.course_id)
              .single()
              .then(({ data: course }) => {
                if (course?.prof_id !== profile.id) {
                  router.push('/professor-dashboard');
                }
              });
          }
        });
    }
  }, [assignmentId, profile, authLoading, router]);

  const handleGrade = (submissionId: string) => {
    setGradingSubmissionId(submissionId);
    setScore(0);
    setFeedback('');
    setGradingError('');
    setSuccess(false);
  };

  const submitGrade = async () => {
    if (!score || !gradingSubmissionId) return;

    const { error } = await supabase
      .from('grades')
      .upsert({ 
        submission_id: gradingSubmissionId, 
        score, 
        feedback 
      }, { 
        onConflict: 'submission_id'  // Upsert si ya existe
      });

    if (error) {
      setGradingError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => {
        setGradingSubmissionId(null);
        // Re-fetch para realtime (o usa hook refresh)
        window.location.reload();  // Simple para demo
      }, 1500);
    }
  };

  if (authLoading || submissionsLoading || profile?.role !== 'profesor') {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (!assignmentTitle) {
    return <div className="min-h-screen flex items-center justify-center">Tarea no encontrada</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Calificar: {assignmentTitle}</h1>
          <Link href="/professor-dashboard" className="text-blue-600 hover:underline">
            ← Volver a Dashboard
          </Link>
        </div>

        {submissions.length === 0 ? (
          <div className="text-center text-gray-500 p-8">No hay envíos para esta tarea.</div>
        ) : (
          <div className="space-y-6">
            {submissions.map((sub) => (
              <SubmissionItem key={sub.id} submission={sub} />
            ))}
          </div>
        )}

        {/* Modal para calificar */}
        {gradingSubmissionId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
              <h3 className="text-xl font-bold mb-4">Calificar Envío</h3>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="Puntaje (0-100)"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full p-3 border rounded-lg mb-4"
                required
              />
              <textarea
                placeholder="Feedback"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full p-3 border rounded-lg h-24 mb-4"
              />
              {gradingError && <p className="text-red-500 text-sm mb-4">{gradingError}</p>}
              {success && <p className="text-green-500 text-sm mb-4">¡Calificación guardada!</p>}
              <div className="flex space-x-2">
                <button
                  onClick={submitGrade}
                  className="flex-1 bg-green-600 text-white p-2 rounded hover:bg-green-700"
                  disabled={!score}
                >
                  Guardar Calificación
                </button>
                <button
                  onClick={() => setGradingSubmissionId(null)}
                  className="flex-1 bg-gray-300 p-2 rounded hover:bg-gray-400"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}