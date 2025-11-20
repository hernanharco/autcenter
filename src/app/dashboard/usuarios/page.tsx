//src/app/dashboard/usuarios/page.tsx
'use client';

import { useFirebase, signOutFirebase, auth } from '@/firebase';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut } from 'lucide-react';

// Importa la Acción de Servidor
import { createSessionCookie } from '@/actions/auth-actions'; 
import { useEffect } from 'react'; // Necesitas useEffect

export default function Dashboard() {
  useAuthRedirect({ redirectIfUnauthenticated: '/login' });
  const { user, isLoading } = useFirebase();
  const router = useRouter();

  // **NUEVO: Llamada a la Acción de Servidor**
  // Dashboard.jsx (dentro de useEffect)
useEffect(() => {
  if (user) {
    // Pasa SÓLO los datos necesarios, creando un nuevo objeto simple
    const userData = {
      uid: user.uid,
      email: user.email,
    };

    createSessionCookie(userData) // <--- Pasa el objeto limpio
      .then(response => {
        if (response.success) {
          console.log('Token JWT almacenado en la cookie exitosamente.');
        } else {
          console.error('Fallo al crear la cookie:', response.message);
        }
      })
      .catch(error => {
        // Este catch maneja el error de serialización, que debería desaparecer
        console.error('Error en la llamada de acción:', error.message); 
      });
  }
}, [user]);

  const handleSignOut = async () => {
    // Si estás usando un token JWT en una cookie HTTP-only,
    // también necesitarás una acción de servidor para eliminar esa cookie.
    // Por ahora, solo cerraremos la sesión de Firebase.
    await signOutFirebase(auth);
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null; 
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6">
        <h1 className="text-xl font-bold">Dashboard</h1>
        <Button variant="ghost" size="icon" onClick={handleSignOut}>
          <LogOut className="h-5 w-5" />
          <span className="sr-only">Sign Out</span>
        </Button>
      </header>
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <Avatar className="h-16 w-16">
                {user.photoURL && <AvatarImage src={user.photoURL} />}
                <AvatarFallback>
                  {user.email?.[0].toUpperCase() ?? 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl">Welcome, {user.displayName ?? user.email}</CardTitle>
                <CardDescription>
                  You are now logged in. This is your personal dashboard.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><span className="font-semibold">Email:</span> {user.email}</p>
                <p><span className="font-semibold">UID:</span> {user.uid}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}