'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';

export interface Attendance {
  id: string;
  status: 'presente' | 'ausente' | 'tardanza';
  timestamp: string;
  student_id: string;
  student_name?: string;
}

export function useAttendances(classId: string, profile: Profile | null) {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!classId || !profile || profile.role !== 'profesor') return setLoading(false);

    const fetchAttendances = async () => {
      try {
        const { data: rawAttendances, error: fetchError } = await supabase
          .from('attendances')
          .select('*')
          .eq('class_id', classId)
          .order('timestamp', { ascending: false });

        if (fetchError) {
          console.error('Error fetching attendances:', fetchError);
          setAttendances([]);
          setLoading(false);
          return;
        }

        const studentIds = rawAttendances?.map((a) => a.student_id) || [];
        if (studentIds.length > 0) {
          const { data: profiles } = await supabase
            .from('profiles')
            .select('id, name')
            .in('id', studentIds);

          const joined = rawAttendances.map((att) => ({
            ...att,
            student_name: profiles?.find((p) => p.id === att.student_id)?.name || 'Anónimo',
          }));
          setAttendances(joined);
        } else {
          setAttendances([]);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setAttendances([]);
      }
      setLoading(false);
    };

    fetchAttendances();

    // Realtime
    const channel = supabase.channel('attendances-changes');
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendances' }, fetchAttendances)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [classId, profile]);

  return { attendances, loading };
}