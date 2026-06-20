'use server';

import { auth, clerkClient } from "@clerk/nextjs/server";

export async function actualizarPasswordSegura(currentPass: string, newPass: string) {
  try {
    // 1. Obtener la sesión actual (Manejo compatible con Clerk v5 y v6)
    const authRecord = typeof auth === 'function' ? await auth() : auth;
    const userId = authRecord.userId;
    
    if (!userId) throw new Error("Sesión no autorizada.");

    // 2. Obtener el cliente de Clerk
    const client = typeof clerkClient === 'function' ? await (clerkClient as any)() : clerkClient;

    // 3. Verificamos la contraseña actual directamente en la base de datos
    const verificacion = await client.users.verifyPassword({
      userId: userId,
      password: currentPass
    });

    if (!verificacion.verified) {
      return { exito: false, mensaje: "La contraseña actual es incorrecta." };
    }

    // 4. Si es correcta, forzamos la actualización sin bloqueos
    await client.users.updateUser(userId, {
      password: newPass
    });

    return { exito: true, mensaje: "¡Contraseña actualizada con éxito!" };
  } catch (error: any) {
    console.error(error);
    return { exito: false, mensaje: "Error interno al actualizar la contraseña." };
  }
}