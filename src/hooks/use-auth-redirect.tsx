'use client';

import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export const useAuthRedirect = (
  {
    redirectIfAuthenticated,
    redirectIfUnauthenticated
  }: {
    redirectIfAuthenticated?: string;
    redirectIfUnauthenticated?: string;
  }) => {
  const { user, isLoading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (redirectIfAuthenticated && user) {
      router.push(redirectIfAuthenticated);
    }

    if (redirectIfUnauthenticated && !user) {
      router.push(redirectIfUnauthenticated);
    }
  }, [user, isLoading, router, redirectIfAuthenticated, redirectIfUnauthenticated]);
};
