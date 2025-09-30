'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useAttendances } from '@/hooks/useAttendances';
import { AttendanceList } from '@/components/AttendanceList';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';
import { QRCodeSVG } from 'qrcode.react';
import Link from 'next/link';

export default function ClassPage() {
  const params = useParams();
  const classId = params.id as string;
  const { profile, loading: authLoading } = useAuth();
  const { attendances, loading: attendancesLoading } = useAttendances(classId, profile as Profile | null);
  const [classData, setClassData] = useState<unknown>(null);
  const [marking, setMarking] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchClass = async () => {
      const { data } = await supabase.from('classes').select('*').eq('id', classId).single();
      setClassData(data);
    };

    fetchClass();

    // Realtime para changes en class (room updates)
    const channel = supabase.channel('class-changes');
    channel
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'classes', filter: `id=eq.${classId}` }, (payload) => {
        setClassData(payload.new);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [classId]);

  const createAndStartMeeting = async () => {
    if (profile?.role !== 'profesor') return;  // Fix: Explícito check rol aquí

    setCreatingRoom(true);
    const roomName = `class-${classId}-${Date.now()}`;
    const { error } = await supabase.from('classes').update({ jitsi_room: roomName }).eq('id', classId);
    if (error) {
      alert('Error creando reunión: ' + error.message);
    } else {
      alert('Reunión creada – estudiantes pueden unirse ahora');
      setClassData({ ...classData, jitsi_room: roomName });
    }
    setCreatingRoom(false);
  };

  const markAttendance = async (status: 'presente' | 'ausente' | 'tardanza' = 'presente') => {
    if (profile?.role !== 'profesor') return alert('Solo profesores marcan asistencia');

    setMarking(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from('attendances').insert({
      class_id: classId,
      student_id: '2ca2dfa9-a1b2-4b02-bba2-6ea606729ee8',  // Demo – en real, select
      status,
    });

    if (error) alert('Error: ' + error.message);
    else alert('Asistencia marcada en realtime');
    setMarking(false);
  };

  const joinViaQR = async () => {
    if (profile?.role !== 'estudiante') return;

    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from('attendances').insert({
      class_id: classId,
      student_id: user!.id,
      status: 'presente',
    });

    if (error) alert('Error uniéndose: ' + error.message);
    else {
      alert('Check-in exitoso!');
      router.push('/student-dashboard');
    }
  };

  if (authLoading || !classData) return <div className="min-h-screen flex items-center justify-center">Cargando clase...</div>;

  const isProfessor = profile?.role === 'profesor';
  const isVirtual = classData.type === 'virtual';
  const hasRoom = !!classData.jitsi_room;

  if (isVirtual) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="p-4 bg-white border-b">
          <div className="flex justify-between">
            <h1 className="text-2xl font-bold">{classData.title} (Virtual)</h1>
            <Link href={isProfessor ? '/professor-dashboard' : '/student-dashboard'} className="text-blue-600">
              ← Dashboard
            </Link>
          </div>
          <p className="text-gray-600">{classData.description}</p>
          <p className="text-sm text-gray-500">Fecha: {new Date(classData.date).toLocaleString()}</p>
        </div>

        <div className="p-4">
          {isProfessor ? (
            <div className="text-center space-y-4">
              <h2 className="text-xl font-bold">Control de Videollamada</h2>
              {hasRoom ? (
                <iframe
                  src={`https://meet.jit.si/${classData.jitsi_room}?userInfo.displayName=${encodeURIComponent(profile?.name || 'Prof')}&config.startWithAudioMuted=false&config.prejoinPageEnabled=false`}
                  allow="camera; microphone; speaker; display-capture; fullscreen"
                  className="w-full h-[70vh] border rounded-lg"
                />
              ) : (
                <div className="bg-white p-6 rounded-lg shadow">
                  <p className="text-gray-600 mb-4">No hay reunión creada aún.</p>
                  <button
                    onClick={createAndStartMeeting}
                    disabled={creatingRoom}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {creatingRoom ? 'Creando...' : 'Crear e Iniciar Videollamada'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center space-y-4">
              <h2 className="text-xl font-bold">Unirse a Videollamada</h2>
              {hasRoom ? (
                <iframe
                  src={`https://meet.jit.si/${classData.jitsi_room}?userInfo.displayName=${encodeURIComponent(profile?.name || 'Estudiante')}&config.startWithAudioMuted=false&config.prejoinPageEnabled=false`}
                  allow="camera; microphone; speaker; display-capture; fullscreen"
                  className="w-full h-[70vh] border rounded-lg"
                />
              ) : (
                <div className="bg-white p-6 rounded-lg shadow">
                  <p className="text-gray-600">El profesor debe crear la reunión primero. Espera y refresca la página.</p>
                  <button onClick={() => window.location.reload()} className="bg-blue-600 text-white px-4 py-2 rounded mt-4">
                    Refrescar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Presencial (sin cambios)
  const isProfessorPres = profile?.role === 'profesor';

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="p-4 bg-white border-b">
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">{classData.title} (Presencial)</h1>
          <Link href={isProfessorPres ? '/professor-dashboard' : '/student-dashboard'} className="text-blue-600">
            ← Dashboard
          </Link>
        </div>
        <p className="text-gray-600">{classData.description}</p>
        <p className="text-sm text-gray-500">Fecha: {new Date(classData.date).toLocaleString()}</p>
      </div>

      <div className="p-4 max-w-4xl mx-auto">
        {isProfessorPres ? (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Marcar Asistencia Manual</h2>
              <div className="space-x-2">
                <button onClick={() => markAttendance('presente')} disabled={marking} className="bg-green-600 text-white px-4 py-2 rounded">
                  Presente
                </button>
                <button onClick={() => markAttendance('tardanza')} disabled={marking} className="bg-yellow-600 text-white px-4 py-2 rounded">
                  Tardanza
                </button>
                <button onClick={() => markAttendance('ausente')} disabled={marking} className="bg-red-600 text-white px-4 py-2 rounded">
                  Ausente
                </button>
              </div>
            </div>
            {attendancesLoading ? (
              <div>Cargando asistentes...</div>
            ) : (
              <AttendanceList attendances={attendances} />
            )}
          </div>
        ) : (
          <div className="text-center space-y-6">
            <h2 className="text-xl font-bold">Check-in Presencial</h2>
            <p className="text-gray-600">Escanea el QR con tu teléfono para marcar asistencia.</p>
            <div className="bg-white p-6 rounded-lg shadow mx-auto max-w-sm">
              <QRCodeSVG value={`http://localhost:3000/class/${classId}/join`} size={200} />
            </div>
            <button
              onClick={joinViaQR}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-semibold"
            >
              Marcar Asistencia Manual
            </button>
          </div>
        )}
      </div>
    </div>
  );
}