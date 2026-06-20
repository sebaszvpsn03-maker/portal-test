import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// 1. Definimos qué rutas son protegidas (requieren sesión activa)
const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)', // Bloquea el dashboard y cualquier subruta
]);

export default clerkMiddleware(async (auth, req) => {
  // 2. Si el cliente intenta entrar al dashboard sin estar logueado...
  if (isProtectedRoute(req)) {
    // ...lo obligamos a ir a la página de inicio de sesión
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Ejecuta el middleware en todas las rutas excepto archivos estáticos (imágenes, css, etc.)
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Siempre ejecuta el middleware para las rutas de la API
    '/(api|trpc)(.*)',
  ],
};