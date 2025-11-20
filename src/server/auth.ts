// next.js/server/auth.ts
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers'; // Importar correctamente

const JWT_SECRET = process.env.JWT_SECRET || 'mi-clave-secreta-de-prueba'; 

interface TokenPayload {
  uid: string;
  email: string;
  iat: number;
  exp: number; 
}

/**
 * Lee la cookie, verifica el JWT y devuelve los datos del usuario.
 * ⚠️ Debe ser una función asíncrona (async)
 */
export async function verifySessionToken(): Promise<{ uid: string, email: string } | null> {
  
  // ✅ SOLUCIÓN: Usar await para obtener la colección de cookies y luego llamar a .get()
  const sessionCookie = (await cookies()).get('session_tokenCenter'); 
  // O de forma más limpia:
  // const sessionCookie = cookies().get('session_tokenCenter');

  if (!sessionCookie) {
    return null;
  }
  
  // ... (El resto de la lógica de verificación sigue igual)
  
  try {
    const token = sessionCookie.value;
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    
    return {
      uid: decoded.uid,
      email: decoded.email,
    };
  } catch (error) {
    console.error('❌ Token inválido o expirado:', error);
    return null;
  }
}