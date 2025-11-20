'use server';

import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// **IMPORTANTE**: Reemplaza esto con una clave secreta fuerte y guárdala en .env
const JWT_SECRET = process.env.JWT_SECRET || 'mi-clave-secreta-de-prueba'; 

export async function createSessionCookie(user) {
  try {
    const { uid, email } = user; // Obtenemos la info del usuario de Firebase

    // 1. Crear el Payload del JWT
    const tokenPayload = {
      uid,
      email,
      // Puedes añadir más información si es necesario
    };

    // 2. Generar el Token JWT
    // El token expira en 1 hora (3600 segundos)
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '1h' });

    // 3. Almacenar el Token en una Cookie HTTP-only
    cookies().set('session_tokenCenter', token, {
      httpOnly: true, // ¡Fundamental para la seguridad! Previene acceso desde JS del cliente.
      secure: process.env.NODE_ENV === 'production', // Usa 'secure' en producción (HTTPS)
      maxAge: 60 * 60 * 1, // 1 hora
      path: '/',
      sameSite: 'Lax',
    });

    // 4. Mostrar mensaje de éxito en la consola del servidor
    console.log('✅ Token JWT generado y cookie de sesión establecida con éxito.');

    // Opcional: retornar un mensaje de éxito
    return { success: true, message: 'Cookie de sesión establecida.' };

  } catch (error) {
    console.error('❌ Error al crear la cookie de sesión:', error);
    return { success: false, message: 'Fallo al establecer la cookie de sesión.' };
  }
}