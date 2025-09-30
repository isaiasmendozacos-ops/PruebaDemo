'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';
import Link from 'next/link';

export default function CreateAssignmentPage() {
  const searchParams = useSearchParams();
  const courseId = searchParams.get('courseId');
  const { profile, loading } = useAuth();
  const router = useRouter();

  // Todos hooks al top (fixed order)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loadingForm, setLoadingForm] = useState(false);
  const [error, setError] = useState('');
  const [courseTitle, setCourseTitle] = useState('');

  // useEffect para redirect (antes de fetch)
  useEffect(() => {
    if (!loading && profile?.role !== 'profesor') {
      router.push('/professor-dashboard');
    }
  }, [profile, loading, router]);

  // useEffect para fetch courseTitle (siempre llamado)
  useEffect(() => {
    if (courseId) {
      supabase
        .from('courses')
        .select('title')
        .eq('id', courseId)
        .single()
        .then(({ data }) => setCourseTitle(data?.title || ''));
    }
  }, [courseId]);

  // Conditional return después de hooks
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (profile?.role !== 'profesor') {
    return null;  // Effect ya redirigió
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) {
      setError('ID de curso requerido');
      return;
    }
    setLoadingForm(true);
    setError('');

    let templateUrl = '';
    if (file) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('assignments')
        .upload(fileName, file);

      if (uploadError) {
        setError(`Error subiendo plantilla: ${uploadError.message}`);
        setLoadingForm(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage.from('assignments').getPublicUrl(fileName);
      templateUrl = publicUrl;
    }

    const { error: insertError } = await supabase
      .from('assignments')
      .insert({
        title,
        description,
        due_date: dueDate,
        file_template: templateUrl,
        course_id: courseId,
      });

    if (insertError) {
      setError(`Error creando tarea: ${insertError.message}`);
    } else {
      router.push('/professor-dashboard');
    }
    setLoadingForm(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-md space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Nueva Tarea</h2>
          {courseTitle && <p className="text-gray-600 text-sm">Para curso: {courseTitle}</p>}
        </div>

        <input
          type="text"
          placeholder="Título de la tarea"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
          required
        />

        <textarea
          placeholder="Descripción"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 border rounded-lg h-24 focus:ring-2 focus:ring-purple-500"
        />

        <input
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
          required
        />

        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
          accept=".pdf,.docx,.pptx"
        />

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={loadingForm || !title || !dueDate}
          className="w-full bg-purple-600 text-white p-3 rounded-lg hover:bg-purple-700 disabled:opacity-50"
        >
          {loadingForm ? 'Creando...' : 'Crear Tarea'}
        </button>

        <Link href="/professor-dashboard" className="block text-center text-blue-600 hover:underline">
          ← Cancelar y Volver
        </Link>
      </form>
    </div>
  );
}