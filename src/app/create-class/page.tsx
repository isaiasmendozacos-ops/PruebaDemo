'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function CreateClassPage() {
  const searchParams = useSearchParams();
  const courseId = searchParams.get('courseId');
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState<'presencial' | 'virtual'>('virtual');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    let jitsiRoom = '';
    if (type === 'virtual') {
      jitsiRoom = `class-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;  // Room único al crear
    }

    const { error } = await supabase.from('classes').insert({
      title,
      description,
      date,
      type,
      jitsi_room: jitsiRoom,
      prof_id: user!.id,
      course_id: courseId,
    });

    if (error) console.error(error);
    else router.push('/professor-dashboard');

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold text-center">Nueva Clase</h2>
        <input type="text" placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border rounded" required />
        <textarea placeholder="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 border rounded" />
        <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-2 border rounded" required />
        <select value={type} onChange={(e) => setType(e.target.value as 'presencial' | 'virtual')} className="w-full p-2 border rounded">
          <option value="virtual">Virtual (Jitsi)</option>
          <option value="presencial">Presencial</option>
        </select>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded">
          {loading ? 'Creando...' : 'Crear Clase'}
        </button>
        <Link href="/professor-dashboard" className="block text-center text-blue-600 hover:underline">
          ← Cancelar
        </Link>
      </form>
    </div>
  );
}