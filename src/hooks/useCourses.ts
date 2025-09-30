'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Course, Profile } from '@/types';

export function useCourses(profile: Profile | null, courseId?: string) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) {
      setCourses([]);
      return;
    }

    let isMounted = true;

    const fetchCourses = async () => {
      setLoading(true);
      try {
        let rawData: Course[] = [];

        if (profile.role === 'profesor') {
          // Cursos creados por el profesor
          let query = supabase
            .from('courses')
            .select('*')
            .eq('prof_id', profile.id)
            .order('created_at', { ascending: false });

          if (courseId) {
            query = supabase
              .from('courses')
              .select('*')
              .eq('id', courseId);
          }

          const { data: profData, error } = await query;
          if (error) {
            console.error('Error fetching professor courses:', {
              message: error.message,
              details: error.details,
              hint: error.hint,
              code: error.code,
            });
          } else {
            rawData = profData || [];
          }
        } else {
          // Cursos del estudiante (via RPC)
          console.log('Fetching student courses via RPC for ID:', profile.id);

          const { data: studentCourses, error } = await supabase
            .rpc('get_student_courses', { p_student_id: profile.id });

          if (error) {
            console.error('Error fetching student courses:', {
              message: error.message,
              details: error.details,
              hint: error.hint,
              code: error.code,
            });
          } else {
            rawData = studentCourses || [];
            console.log(
              'Student courses loaded:',
              rawData.length,
              rawData.map((c) => c.title)
            );
          }
        }

        if (isMounted) setCourses(rawData);
      } catch (err) {
        console.error('Unexpected error in fetchCourses:', err);
        if (isMounted) setCourses([]);
      }
      if (isMounted) setLoading(false);
    };

    fetchCourses();

    // Suscripción en tiempo real para cursos creados/actualizados
    const channel = supabase
      .channel('courses-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'courses' },
        fetchCourses
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [profile, courseId]);

  return { courses, loading };
}
