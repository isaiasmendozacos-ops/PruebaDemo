'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';

export interface EnrollmentStatus {
  enrolled: boolean;
  loading: boolean;
}

export function useEnrollments(courseId: string, profile: Profile | null) {
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId || !profile || profile.role !== 'estudiante') {
      setEnrolled(false);
      setLoading(false);
      return;
    }

    const checkEnrollment = async () => {
      try {
        // Secuencial: Enrollments del student → Classes → Filter by course_id
        const { data: enrollments } = await supabase
          .from('enrollments')
          .select('class_id')
          .eq('student_id', profile.id);

        const classIds = enrollments?.map((e) => e.class_id) || [];
        if (classIds.length === 0) {
          setEnrolled(false);
          setLoading(false);
          return;
        }

        const { data: classes } = await supabase
          .from('classes')
          .select('id')
          .in('id', classIds)
          .eq('course_id', courseId);

        const isEnrolled = classes && classes.length > 0;
        console.log('Enrollment check for course', courseId, ':', isEnrolled);  // Debug
        setEnrolled(isEnrolled);
      } catch (err) {
        console.error('Unexpected error in checkEnrollment:', err);
        setEnrolled(false);
      }
      setLoading(false);
    };

    checkEnrollment();

    const channel = supabase.channel('enrollments-changes');
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enrollments' }, checkEnrollment)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [courseId, profile]);

  return { enrolled, loading };
}