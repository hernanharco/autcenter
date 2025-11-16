'use client';
import { FirebaseProvider } from '@/firebase/provider';
import type { ReactNode } from 'react';

// This provider is used to prevent SSR issues with firebase
// since it's a client-side library
export const FirebaseClientProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  return <FirebaseProvider>{children}</FirebaseProvider>;
};
