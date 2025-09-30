'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useSubmissions } from '@/hooks/useSubmissions';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';
import Link from 'next/link';

export default function SubmitAssignmentPage() {
  const params = useParams();
  const assignmentId = params.id as string;
  const { profile, loading: authLoading } = useAuth();
  const { submission, loading: submissionLoading } = useSubmissions(assignmentId, profile as Profile | null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const router = useRouter();

  // Redirect si no estudiante o no acceso
  useEffect(() => {
    if (!authLoading && profile?.role !== 'estudiante') {
      router.push('/student-dashboard');
    } else if (profile && assignmentId) {
      // Fetch título tarea
      supabase.from('assignments').select('title').eq('id', assignmentId).single().then(({ data }) => {
        if (data) setAssignmentTitle(data.title);
      });
    }
  }, [assignmentId, profile, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Selecciona un archivo');
      return;
    }
    setUploading(true);
    setError('');

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('submissions')
      .upload(fileName, file);

    if (uploadError) {
      setError(`Error subiendo: ${uploadError.message}`);
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from('submissions').getPublicUrl(fileName);

    // Fix: Upsert – inserta o actualiza si existe (evita duplicate key)
    const { error: upsertError } = await supabase
      .from('submissions')
      .upsert({ 
        assignment_id: assignmentId, 
        student_id: profile!.id, 
        file_url: publicUrl 
      }, { 
        onConflict: 'assignment_id,student_id'  // Actualiza file_url si duplicado
      })
      .select();

    if (upsertError) {
      setError(`Error enviando: ${upsertError.message}`);
    } else {
      setSuccess(true);
      setTimeout(() => router.push('/student-dashboard'), 2000);
    }
    setUploading(false);
  };

  if (authLoading || submissionLoading || profile?.role !== 'estudiante') {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (submission) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-4">Envío Actualizado</h1>
          <p>Archivo actual: <a href={submission.file_url} target="_blank" className="text-blue-600">Ver Archivo</a></p>
          <p className="text-sm text-gray-500">Puedes reenviar para actualizar.</p>
          <Link href="/student-dashboard" className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded">
            ← Volver
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Enviar Tarea: {assignmentTitle}</h1>
          <Link href="/student-dashboard" className="text-blue-600 hover:underline">
            ← Volver
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6">
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            accept=".pdf,.zip,.docx"
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-500 text-sm">¡Enviado exitosamente!</p>}
          <button
            type="submit"
            disabled={uploading || !file}
            className="w-full bg-orange-600 text-white p-3 rounded-lg hover:bg-orange-700 disabled:opacity-50"
          >
            {uploading ? 'Enviando...' : 'Enviar Tarea'}
          </button>
        </form>
      </div>
    </div>
  );
}