// middleware.ts

import { NextResponse, NextRequest } from 'next/server'; // <-- Importa NextRequest
import jwt from 'jsonwebtoken';

// Asegúrate de que esta clave secreta COINCIDA con la de tu Server Action (auth-actions.js)
const JWT_SECRET = process.env.JWT_SECRET || 'mi-clave-secreta-de-prueba'; 

// Aplica el tipo NextRequest al parámetro 'request'
export async function middleware(request: NextRequest) {
  // 1. Obtener el token de la cookie
  const token = request.cookies.get('session_token')?.value;
  const pathname = request.nextUrl.pathname;

  // ... (El resto de la lógica del middleware sigue igual) ...
  
  const publicPaths = ['/login', '/register', '/']; 
  const isPublicPath = publicPaths.includes(pathname);

  if (!token && !isPublicPath) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  if (token) {
    try {
      jwt.verify(token, JWT_SECRET);
      
      if (isPublicPath) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }

    } catch (error) {
      console.log("Token inválido o expirado:", (error as Error).message);
      
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('session_token');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register', '/'], 
};