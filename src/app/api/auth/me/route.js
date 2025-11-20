// next.js/src/app/api/auth/me/route.ts
import { NextResponse } from 'next/server';
import { verifySessionToken } from '@/server/auth'; // Importa la función de verificación
import { cookies } from 'next/headers';
/**
 * GET /api/auth/me
 * Endpoint que devuelve el estado de autenticación y los datos del usuario.
 */
export async function GET() {
  const userData = await verifySessionToken();

  if (userData) {
    // 200 OK: Sesión válida. Devolvemos los datos del usuario.
    return NextResponse.json({ 
      isAuthenticated: true,
      user: userData 
    }, { status: 200 });
  } else {
    // 401 Unauthorized: Sesión no válida o expirada.
    return NextResponse.json({ 
      isAuthenticated: false,
      user: null 
    }, { status: 401 });
  }
}

/**
 * POST /api/auth/logout
 * Elimina la cookie de sesión del navegador.
 */
export async function POST() {
    
    // 1. ELIMINAR LA COOKIE
    // Al establecer la expiración a 0 o a una fecha pasada,
    // el navegador la borra inmediatamente.
    cookies().set('session_tokenCenter', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 0, // 👈 Esto borra la cookie
        path: '/',
        sameSite: 'Lax',
    });

    console.log('✅ Cookie de sesión eliminada.');

    // 2. Devolver una respuesta exitosa
    return NextResponse.json(
        { success: true, message: 'Sesión cerrada exitosamente.' }, 
        { status: 200 }
    );
}