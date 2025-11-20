// next.js/src/app/api/auth/logout/route.ts

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers'; 

export async function POST() {
    
    (await cookies()).set('session_tokenCenter', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 0, 
        path: '/',
        sameSite: 'Lax',
    });

    return NextResponse.json(
        { success: true, message: 'Sesión cerrada exitosamente.' }, 
        { status: 200 }
    );
}