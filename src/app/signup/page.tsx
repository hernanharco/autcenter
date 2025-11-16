'use client';
import AuthLayout from '@/components/auth/auth-layout';
import SignUpForm from '@/components/auth/signup-form';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';

export default function SignUpPage() {
  useAuthRedirect({ redirectIfAuthenticated: '/dashboard' });

  return (
    <AuthLayout>
      <SignUpForm />
    </AuthLayout>
  );
}
