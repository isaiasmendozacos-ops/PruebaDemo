'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';

export interface Submission {
  id: string;
  file_url: string;
  submitted_at: string;
  student_id: string;
  student_name?: string;  // De join manual
}

export function useSubmissions(assignmentId: string, profile: Profile | null) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!assignmentId || !profile) return setLoading(false);

    const fetchSubmissions = async () => {
      try {
        // Check ownership para prof first
        if (profile.role === 'profesor') {
          const { data: assignment } = await supabase.from('assignments').select('course_id').eq('id', assignmentId).single();
          if (!assignment) {
            setSubmissions([]);
            setLoading(false);
            return;
          }
          const { data: course } = await supabase.from('courses').select('prof_id').eq('id', assignment.course_id).single();
          if (course?.prof_id !== profile.id) {
            setSubmissions([]);
            setLoading(false);
            return;
          }
        }

        // Fetch submissions base
        const { data: rawSubmissions, error: fetchError } = await supabase
          .from('submissions')
          .select('*')
          .eq('assignment_id', assignmentId)
          .order('submitted_at', { ascending: false });

        if (fetchError) {
          console.error('Error fetching submissions base:', fetchError);
          setSubmissions([]);
          setLoading(false);
          return;
        }

        if (profile.role === 'estudiante') {
          // Filter own
          const ownSub = rawSubmissions?.find((s) => s.student_id === profile.id) || null;
          setSubmissions(ownSub ? [ownSub] : []);
        } else {
          // Prof: All, join profiles manual
          const studentIds = rawSubmissions?.map((s) => s.student_id) || [];
          if (studentIds.length > 0) {
            const { data: profiles } = await supabase
              .from('profiles')
              .select('id, name')
              .in('id', studentIds);

            const joined = rawSubmissions.map((sub) => ({
              ...sub,
              student_name: profiles?.find((p) => p.id === sub.student_id)?.name || 'Anónimo',
            }));
            setSubmissions(joined);
          } else {
            setSubmissions([]);
          }
        }
      } catch (err) {
        console.error('Unexpected error in fetchSubmissions:', err);
        setSubmissions([]);
      }
      setLoading(false);
    };

    fetchSubmissions();

    // Realtime
    const channel = supabase.channel('submissions-changes');
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' }, fetchSubmissions)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [assignmentId, profile]);

  return { submissions, loading };
}