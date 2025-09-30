'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function HomePage() {
  const { profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile) {
      router.push('/dashboard');  // Si ya logueado, ve directo al dashboard
    }
  }, [profile, loading, router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center max-w-md p-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Bienvenido a Edu Mixta</h1>
        <p className="text-lg text-gray-600 mb-8">Sistema de educación mixta: presencial y virtual, con tareas y materiales fáciles de usar.</p>
        <Link
          href="/login"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
        >
          Iniciar Sesión
        </Link>
      </div>
    </div>
  );
}