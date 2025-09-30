'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardRedirectPage() {
  const { profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile) {
      const path = profile.role === 'profesor' ? '/professor-dashboard' : '/student-dashboard';
      router.push(path);
    }
  }, [profile, loading, router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Redirigiendo...</div>;

  return null;
}