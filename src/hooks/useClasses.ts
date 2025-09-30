'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Class, Profile } from '@/types';

export function useClasses(profile: Profile | null, courseId?: string) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return setLoading(false);

    const fetchClasses = async () => {
      let query = supabase.from('classes').select('*').order('date', { ascending: true });
      if (profile.role === 'profesor') {
        query = query.eq('prof_id', profile.id);
        if (courseId) query = query.eq('course_id', courseId);  // Filtro por curso para gestión
      }
      const { data, error } = await query;
      if (error) {
        console.error('Error fetching classes:', error);
        setClasses([]);
      } else {
        setClasses(data || []);
      }
      setLoading(false);
    };

    fetchClasses();

    const channel = supabase.channel('classes-changes');
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'classes' }, fetchClasses)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [profile, courseId]);  // Depend de courseId

  return { classes, loading };
}