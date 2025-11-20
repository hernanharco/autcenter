// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ⚠️ IMPORTANTE: Ajusta este valor al dominio y puerto de tu proyecto Vite.
const ALLOWED_ORIGIN = 'http://localhost:5173';

export function middleware(request: NextRequest) {
    const response = NextResponse.next();
    
    // 1. Añadir el origen permitido
    response.headers.set('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    
    // 2. Permitir los métodos HTTP que vas a usar (GET, POST, etc.)
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    
    // 3. Permitir las credenciales (cookies, en este caso HttpOnly)
    // Esto es FUNDAMENTAL para que las cookies HttpOnly funcionen en peticiones cross-origin.
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    
    // 4. Permitir las cabeceras comunes
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Manejar peticiones preflight (OPTIONS)
    if (request.method === 'OPTIONS') {
        return response;
    }

    return response;
}

// Aplicar el middleware solo a tus rutas de API
export const config = {
    matcher: '/api/:path*',
};