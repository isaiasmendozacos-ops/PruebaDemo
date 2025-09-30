'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';

export interface CourseMaterial {
  id: string;
  title: string;
  file_url: string;
  description: string;
}

export function useCourseMaterials(courseId: string, profile: Profile | null) {
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId || !profile) return setLoading(false);

    const fetchMaterials = async () => {
      try {
        // Check acceso: Student via enrollment, prof directo
        if (profile.role === 'estudiante') {
          // Verifica inscripción en clase del curso
          const { data: enrolledClasses } = await supabase
            .from('enrollments')
            .select('class_id')
            .eq('student_id', profile.id);

          const classIds = enrolledClasses?.map((e) => e.class_id) || [];
          const { data: classes } = await supabase
            .from('classes')
            .select('id')
            .in('id', classIds)
            .eq('course_id', courseId);

          if (!classes || classes.length === 0) {
            setMaterials([]);
            setLoading(false);
            return;  // No acceso
          }
        }

        // Fetch materiales
        const { data, error } = await supabase
          .from('course_materials')
          .select('*')
          .eq('course_id', courseId)
          .order('uploaded_at', { ascending: false });

        if (error) {
          console.error('Error fetching materials:', error);
          setMaterials([]);
        } else {
          setMaterials(data || []);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setMaterials([]);
      }
      setLoading(false);
    };

    fetchMaterials();

    // Realtime
    const channel = supabase.channel('materials-changes');
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'course_materials' }, fetchMaterials)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [courseId, profile]);

  return { materials, loading };
}