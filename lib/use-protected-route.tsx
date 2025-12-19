// lib/use-protected-route.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './auth-context';

export function useProtectedRoute(options?: {
  requireAuth?: boolean;
  requireAdmin?: boolean;
  redirectTo?: string;
}) {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  
  const {
    requireAuth = true,
    requireAdmin = false,
    redirectTo = '/signin'
  } = options || {};

  useEffect(() => {
    if (!loading) {
      // Check if user is required but not logged in
      if (requireAuth && !user) {
        window.location.href = redirectTo;
        return;
      }

      // Check if admin is required but user is not admin
      if (requireAdmin && profile?.role !== 'admin') {
        window.location.href = '/dashboard';
        return;
      }
    }
  }, [user, profile, loading, requireAuth, requireAdmin, redirectTo]);

  return { user, profile, loading };
}