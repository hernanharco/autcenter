'use client';
import AuthLayout from '@/components/auth/auth-layout';
import LoginForm from '@/components/auth/login-form';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';

export default function LoginPage() {
  useAuthRedirect({ redirectIfAuthenticated: '/dashboard' });

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}
