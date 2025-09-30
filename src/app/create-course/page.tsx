'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';

export default function CreateCoursePage() {
  const { profile, loading } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (profile?.role !== 'profesor') {
    router.push('/dashboard');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setUploadProgress(0);

    // Upload archivo si existe
    let materialUrl = '';
    if (file) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${fileExt}`;
      const { data, error: uploadError } = await supabase.storage
        .from('materials')
        .upload(fileName, file, {
          upsert: true,
        });

      if (uploadError) {
        setError(`Error subiendo archivo: ${uploadError.message}`);
        return;
      }

      const { data: { publicUrl } } = supabase.storage.from('materials').getPublicUrl(fileName);
      materialUrl = publicUrl;
    }

    // Insertar curso
    const { data: newCourse, error: insertError } = await supabase
      .from('courses')
      .insert({ title, description, prof_id: profile.id })
      .select()
      .single();

    if (insertError) {
      setError(`Error creando curso: ${insertError.message}`);
      return;
    }

    // Insertar material si hay URL
    if (materialUrl && newCourse) {
      const { error: materialError } = await supabase
        .from('course_materials')
        .insert({
          course_id: newCourse.id,
          title: file!.name,
          file_url: materialUrl,
          description: 'Material adjunto al curso',
        });

      if (materialError) {
        console.error('Error insertando material:', materialError);
      }
    }

    setSuccess(true);
    setTimeout(() => router.push('/dashboard'), 1500);  // Redirige después de éxito
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-md space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Crear Nuevo Curso</h2>
          <p className="text-gray-600">Sube materiales opcionales (PDF, DOC, etc.).</p>
        </div>

        <input
          type="text"
          placeholder="Título del curso"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />

        <textarea
          placeholder="Descripción del curso"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg h-24 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={4}
        />

        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          accept=".pdf,.doc,.docx,.ppt,.pptx"
        />

        {uploadProgress > 0 && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
          </div>
        )}

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        {success && <p className="text-green-500 text-sm text-center">¡Curso creado exitosamente!</p>}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
          disabled={!title || uploadProgress > 0}
        >
          Crear Curso
        </button>
      </form>
    </div>
  );
}