'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useCourseMaterials } from '@/hooks/useCourseMaterials';
import { useClasses } from '@/hooks/useClasses';
import { useAssignments } from '@/hooks/useAssignments';
import { MaterialItem } from '@/components/MaterialItem';
import { CourseManagement } from '@/components/CourseManagement';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types';
import Link from 'next/link';

export default function CourseDetailsPage() {
  const params = useParams();
  const courseId = params.id as string;
  const { profile, loading: authLoading } = useAuth();
  const { materials, loading: materialsLoading } = useCourseMaterials(courseId, profile as Profile | null);
  const { classes, loading: classesLoading } = useClasses(profile as Profile | null, courseId);
  const { assignments, loading: assignmentsLoading } = useAssignments(profile as Profile | null, courseId);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [enrolledStudents, setEnrolledStudents] = useState<Profile[]>([]);
  const [availableStudents, setAvailableStudents] = useState<Profile[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [enrolling, setEnrolling] = useState(false);
  const router = useRouter();

  // Fetch título/descripción del curso
  useEffect(() => {
    if (courseId) {
      supabase
        .from('courses')
        .select('title, description')
        .eq('id', courseId)
        .single()
        .then(({ data }) => {
          if (data) {
            setCourseTitle(data.title);
            setCourseDescription(data.description);
          } else {
            router.push('/dashboard');
          }
        });
    }
  }, [courseId, router]);

  // Fetch enrolled/available students
  useEffect(() => {
    if (!courseId || profile?.role !== 'profesor') return;

    const fetchStudents = async () => {
      // Enrolled
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('student_id')
        .eq('enrollments.classes.course_id', courseId);
      const enrolledIds = enrollments?.map((e) => e.student_id) || [];
      const { data: enrolledProfiles } = await supabase
        .from('profiles')
        .select('*')
        .in('id', enrolledIds)
        .eq('role', 'estudiante');
      setEnrolledStudents(enrolledProfiles || []);

      // Available (no enrolled)
      const { data: allStudents } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'estudiante');
      const available = allStudents?.filter((s) => !enrolledIds.includes(s.id)) || [];
      setAvailableStudents(available);
    console.log('Available students:', available.length, available);  // Debug – ve en browser console
    console.log('Enrolled students:', enrolledStudents.length, enrolledStudents);
    };

    fetchStudents();
  }, [courseId, profile]);

  const handleEnrollStudent = async () => {
    if (!selectedStudentId) return;

    setEnrolling(true);
    // Enroll en primera class del course
    const { data: firstClass } = await supabase
      .from('classes')
      .select('id')
      .eq('course_id', courseId)
      .limit(1);

    if (!firstClass?.[0]) {
      alert('No hay clases en este curso para inscribir');
      setEnrolling(false);
      return;
    }

    const { error } = await supabase.from('enrollments').insert({
      class_id: firstClass[0].id,
      student_id: selectedStudentId,
    });

    if (error) {
      alert('Error inscribiendo: ' + error.message);
    } else {
      alert('Estudiante inscrito exitosamente');
      setSelectedStudentId('');
      // Refresh lists
      window.location.reload();
    }
    setEnrolling(false);
  };

  // Check acceso por rol
  useEffect(() => {
    if (!authLoading && profile && courseId) {
      if (profile.role === 'estudiante') {
        // Student: Check enrollment
        supabase
          .from('enrollments')
          .select('class_id')
          .eq('student_id', profile.id)
          .then(({ data: enrollments }) => {
            const classIds = enrollments?.map((e) => e.class_id) || [];
            supabase
              .from('classes')
              .select('id')
              .in('id', classIds)
              .eq('course_id', courseId)
              .then(({ data: classes }) => {
                if (!classes || classes.length === 0) router.push('/student-dashboard');
              });
          });
      } else if (profile.role === 'profesor') {
        // Prof: Check ownership
        supabase
          .from('courses')
          .select('prof_id')
          .eq('id', courseId)
          .single()
          .then(({ data: course }) => {
            if (course?.prof_id !== profile.id) router.push('/professor-dashboard');
          });
      }
    }
  }, [courseId, profile, authLoading, router]);

  if (authLoading || materialsLoading || classesLoading || assignmentsLoading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  if (!courseTitle) {
    return <div className="min-h-screen flex items-center justify-center">Curso no encontrado</div>;
  }

  const isProfessor = profile?.role === 'profesor';

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{courseTitle}</h1>
            <p className="text-gray-600">{courseDescription}</p>
          </div>
          <Link href={isProfessor ? '/professor-dashboard' : '/student-dashboard'} className="text-blue-600 hover:underline">
            ← Volver a Dashboard
          </Link>
        </div>

        {isProfessor ? (
          <div className="space-y-8">
            {/* Gestión clases/tareas */}
            <CourseManagement courseId={courseId} classes={classes} assignments={assignments} />

            {/* Nueva Sección: Gestionar Inscripciones */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-4">Gestionar Inscripciones</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Estudiantes Inscritos ({enrolledStudents.length})</h4>
                  <ul className="space-y-1">
                    {enrolledStudents.map((student) => (
                      <li key={student.id} className="text-sm bg-gray-50 p-2 rounded">
                        {student.name}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Inscribir Estudiante</h4>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full p-2 border rounded-lg mb-2"
                  >
                    <option value="">Selecciona estudiante</option>
                    {availableStudents.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.name}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleEnrollStudent}
                    disabled={!selectedStudentId || enrolling}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    {enrolling ? 'Inscribiendo...' : 'Inscribir'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-4">Materiales del Curso</h3>
              {materials.length === 0 ? (
                <p className="text-gray-500">No hay materiales disponibles aún.</p>
              ) : (
                <div className="space-y-4">
                  {materials.map((material) => (
                    <MaterialItem key={material.id} material={material} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}