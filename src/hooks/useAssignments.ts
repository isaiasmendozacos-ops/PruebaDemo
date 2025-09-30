'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Assignment, Profile } from '@/types';

export function useAssignments(profile: Profile | null, courseId?: string) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return setLoading(false);

    const fetchAssignments = async () => {
      try {
        let data: Assignment[] = [];

        if (profile.role === 'profesor') {
          let query;
          if (courseId) {
            query = supabase.from('assignments').select('*').eq('course_id', courseId);
          } else {
            const { data: profCourses } = await supabase
              .from('courses')
              .select('id')
              .eq('prof_id', profile.id);
            const courseIds = profCourses?.map((c) => c.id) || [];
            if (courseIds.length === 0) {
              setAssignments([]);
              setLoading(false);
              return;
            }
            query = supabase
              .from('assignments')
              .select('*')
              .in('course_id', courseIds)
              .order('due_date', { ascending: true });
          }
          const { data: profData, error } = await query;
          if (error) {
            console.error('Error fetching prof assignments:', error);
            setAssignments([]);
          } else {
            data = profData || [];
          }
        } else {
          // Student: RPC con param renombrado
          const { data: rpcData, error } = await supabase.rpc('get_student_assignments', {
            p_student_id: profile.id,  // Fix: Param renombrado
          });

          if (error) {
            console.error('RPC error in student assignments:', error);
            setAssignments([]);
          } else {
            data = rpcData || [];
          }
        }

        setAssignments(data);
      } catch (err) {
        console.error('Unexpected error in fetchAssignments:', err);
        setAssignments([]);
      }
      setLoading(false);
    };

    fetchAssignments();

    const channel = supabase.channel('assignments-changes');
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assignments' }, fetchAssignments)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [profile, courseId]);

  return { assignments, loading };
}