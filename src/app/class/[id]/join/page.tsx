'use client';

import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function JoinClassPage() {
  const params = useParams();
  const classId = params.id as string;
  const router = useRouter();

  useEffect(() => {
    const markAttendance = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Debes iniciar sesión para check-in');
        router.push('/login');
        return;
      }

      const { error } = await supabase.from('attendances').insert({
        class_id: classId,
        student_id: user.id,
        status: 'presente',
      });

      if (error) {
        alert('Error en check-in: ' + error.message);
      } else {
        alert('¡Check-in exitoso!');
        router.push('/student-dashboard');
      }
    };

    markAttendance();
  }, [classId, router]);

  return <div className="min-h-screen flex items-center justify-center">Procesando check-in...</div>;
}