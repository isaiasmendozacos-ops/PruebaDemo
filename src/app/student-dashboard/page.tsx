'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useClasses } from '@/hooks/useClasses';
import { useCourses } from '@/hooks/useCourses';
import { useAssignments } from '@/hooks/useAssignments';
import { ClassCard } from '@/components/ClassCard';
import { CourseCard } from '@/components/CourseCard';
import { AssignmentCard } from '@/components/AssignmentCard';
import { Profile } from '@/types';

export default function StudentDashboardPage() {
  const { profile, loading: authLoading } = useAuth();
  const { classes, loading: classesLoading } = useClasses(profile as Profile | null);
  const { courses, loading: coursesLoading } = useCourses(profile as Profile | null);
  const { assignments, loading: assignmentsLoading } = useAssignments(profile as Profile | null);
  const [activeTab, setActiveTab] = useState<'clases' | 'cursos' | 'tareas'>('clases');
  const router = useRouter();

  // Fix: Check profile exists before role comparison (no loop si null)
  useEffect(() => {
    if (!authLoading && profile && profile.role !== 'estudiante') {
      router.push('/professor-dashboard');
    }
  }, [profile, authLoading, router]);

  if (authLoading || !profile || profile.role !== 'estudiante') {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'clases':
        if (classesLoading) return <div className="p-8 text-center">Cargando clases...</div>;
        return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {classes.map((cls) => <ClassCard key={cls.id} classItem={cls} />)}
          </div>
        );
      case 'cursos':
        if (coursesLoading) return <div className="p-8 text-center">Cargando cursos...</div>;
        return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => <CourseCard key={course.id} course={course} isProfessor={false} profile={profile} />)}
          </div>
        );
      case 'tareas':
        if (assignmentsLoading) return <div className="p-8 text-center">Cargando tareas...</div>;
        return (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {assignments.map((assign) => <AssignmentCard key={assign.id} assignment={assign} profile={profile} />)}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Estudiante</h1>
          <div className="space-x-4">
            <Link href="/professor-dashboard" className="text-blue-600 hover:underline">Ver Vista Profesor</Link>
            <Link href="/logout" className="text-red-600 hover:underline">Cerrar Sesión</Link>
          </div>
        </div>

        <div className="flex space-x-1 mb-6 border-b border-gray-200">
          {(['clases', 'cursos', 'tareas'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === tab
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {renderTabContent()}
      </div>
    </div>
  );
}