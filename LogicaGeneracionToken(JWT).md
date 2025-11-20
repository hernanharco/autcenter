https://www.youtube.com/watch?v=UqnnhAZxRac&t=4313s

# 🛠️ Solución Sugerida (Usando una Acción de Servidor)
Aquí te muestro cómo sería la estructura para manejar esto en el servidor usando una Acción de Servidor de Next.js, ya que es el enfoque moderno para manejar código de servidor:

## 1. Instalar Dependencias
Necesitas jsonwebtoken y la librería para manejar cookies en el servidor (cookie).
```
pnpm install jsonwebtoken cookie
```
## 2. Crear una Acción de Servidor para Generar y Almacenar el Token
Dado que el componente Dashboard es un Cliente, necesitas una función de Servidor separada. Asumamos que la llamas después de que un usuario inicia sesión con éxito.

src/actions/auth-actions.js (o similar)
```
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
    cookies().set('session_token', token, {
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
```
## 3. Integrar la Acción de Servidor en tu Componente Cliente
Deberás llamar a esta función después de que Firebase confirme que el usuario ha iniciado sesión. Esto idealmente se haría en la página de login o en el hook que manejas la autenticación, pero por simplicidad, lo haremos en tu Dashboard para ver el flujo.

```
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
```
________
Si ves el mensaje "Token JWT almacenado en la cookie exitosamente." en la consola del cliente, significa que la Acción de Servidor (createSessionCookie) se ejecutó correctamente y logró:

1. Recibir los datos del usuario sin problemas de serialización (lo que indica que la corrección del RangeError al enviar solo uid y email funcionó).

2. Generar el Token JWT con jsonwebtoken.

3. Establecer la cookie session_token en el navegador.

## ✅ Próximo Paso Crucial: Verificar la Seguridad
Ahora que sabes que el token se está creando, el paso más importante es confirmar la seguridad de esa cookie, que es su característica principal: HttpOnly.

Te pido que realices la verificación final en el navegador:

### 1. Revisa las Herramientas de Desarrollador 🔎
1. Abre tu aplicación en el navegador.

2. Presiona F12 (o Clic derecho > Inspeccionar) para abrir las Herramientas de Desarrollador.

3. Ve a la pestaña "Application" (Aplicación).

4. En el menú de la izquierda, expande "Storage" y selecciona "Cookies" para tu dominio (http://localhost).

Busca la cookie con el nombre session_token y confirma que la columna HttpOnly tenga una marca de verificación (✓).

### 2. Confirma la Protección desde JavaScript (Consola) 🔒
Para asegurarte de que el código del cliente no puede robar el token:

1. Ve a la pestaña "Console" (Consola) en las Herramientas de Desarrollador.

2. Escribe el siguiente comando y presiona Enter:

JavaScript
```
document.cookie
```

Resultado Esperado:

Deberías ver todas las cookies que no son HttpOnly. Si la cookie session_token no aparece en este resultado, significa que está correctamente protegida y tu implementación de JWT basada en cookies seguras está funcionando.

________

✅ Confirmación de Seguridad
La salida de document.cookie que has mostrado contiene varias cookies (rl_anonymous_id, rl_user_id, ph_phc_..., csrftoken, etc.).

Lo más importante: Tu cookie de sesión (session_token) NO aparece en esta lista.

Que la cookie no aparezca al usar document.cookie significa que el flag HttpOnly está funcionando como debe. El navegador está ocultando el valor del token a cualquier código JavaScript que se ejecute en el cliente, protegiéndolo contra ataques XSS (Cross-Site Scripting).
_____
# 🔒 Próximo Paso: Proteger Rutas con el Token
Ahora que el token se está creando de forma segura y se está almacenando con el flag HttpOnly, el siguiente paso es utilizarlo. Necesitas leer esta cookie en el servidor para verificar que el usuario está autenticado antes de darle acceso a datos o rutas protegidas.

El mejor lugar para hacer esto en Next.js es usando un Middleware o en las Rutas de API (API Routes).

Opción 1: Proteger Rutas con Next.js Middleware
Un Middleware te permite ejecutar código antes de que una solicitud se complete, lo que es perfecto para verificar la autenticación en todas las rutas de tu aplicación (excepto /login, /register, etc.).

## 0. Creando la carpeta de server - muestra que va a devolver cuando se haga la consulta
```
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
```

## 1. Crea el Archivo middleware.js
Crea un archivo llamado middleware.js (o middleware.ts) en la raíz de tu carpeta src/app o en la raíz de tu proyecto.
```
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
```

## Debemos de crear el api
Con esto podemos leer la informacion llamando una api, tambien funciona si lo hacemos de postman pero debemos de colocar en header 
para postaman
![alt text](image.png)

la informacion que colocamos en value se saca en f12, aplication

creando la clase para que funcione la ruta
```
// next.js/src/app/api/auth/me/route.ts
import { NextResponse } from 'next/server';
import { verifySessionToken } from '@/server/auth'; // Importa la función de verificación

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
```

# Proceso para desmontar una Cookie
```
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
```
