'use client';

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actualizarPasswordSegura } from "./acciones";

export default function ProfileSettingsPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const router = useRouter();
  
  // Estados para el cambio de contraseña
  const [cambiandoPass, setCambiandoPass] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Estados de la interfaz
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });

  if (!isLoaded || !isSignedIn) return <div className="min-h-screen bg-[#FDFDFD]" />;

  // Función para guardar (Ahora solo maneja la contraseña)
  const handleGuardarCambios = async () => {
    // Si no hay intención de cambiar clave, no hacemos nada
    if (!cambiandoPass || !newPassword) {
      setMensaje({ texto: "No hay cambios pendientes por guardar.", tipo: "error" });
      setTimeout(() => setMensaje({ texto: "", tipo: "" }), 3000);
      return;
    }

    setLoading(true);
    setMensaje({ texto: "", tipo: "" });

    try {
      if (!currentPassword) {
        throw new Error("Debes ingresar tu contraseña actual para poder cambiarla.");
      }
      
      // Llamamos a nuestro Server Action
      const respuesta = await actualizarPasswordSegura(currentPassword, newPassword);
      
      if (!respuesta.exito) {
        throw new Error(respuesta.mensaje);
      }
      
      // Limpiamos los campos tras el éxito
      setCambiandoPass(false);
      setCurrentPassword("");
      setNewPassword("");

      setMensaje({ texto: "¡Contraseña actualizada con éxito!", tipo: "success" });
      setTimeout(() => setMensaje({ texto: "", tipo: "" }), 3000);

    } catch (error: any) {
      console.error(error);
      const errorText = error.message || "Hubo un error al guardar los cambios.";
      setMensaje({ texto: errorText, tipo: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] font-sans selection:bg-[#C5A059]/20 flex flex-col">
      
      {/* HEADER */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex justify-between items-center border-b border-slate-100">
        
        {/* IZQUIERDA: Etiqueta del Panel + Identidad Visual separada por una línea */}
        <div className="flex items-center gap-6">
          <div className="bg-[#1A1A1A] text-[#C5A059] text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded shadow-sm">
            Panel Interno
          </div>
          
          <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
            <img 
              src="/logo-arica.png" 
              alt="Logo Arica & Abogados" 
              className="h-8 w-auto object-contain"
            />
            <p className="text-[12px] tracking-[0.2em] text-slate-500 hidden sm:block font-medium" style={{ fontFamily: 'Copperplate, fantasy' }}>
              ARICA &amp; ABOGADOS
            </p>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="w-full max-w-3xl mx-auto px-6 py-10 flex-1 animate-fadeIn">
        
        {/* BOTÓN REGRESAR */}
        <button 
          onClick={() => router.push("/personal/dashboard")}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-[#C5A059] transition-colors mb-8"
        >
          <span>←</span> Regresar al Centro de Mando
        </button>

        <div className="space-y-1 border-b border-slate-100 pb-6 mb-8">
          <h1 className="text-2xl font-light tracking-widest uppercase text-slate-800">
            Configuración de Perfil
          </h1>
        </div>

        {/* FORMULARIO DE PERFIL */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-8">
          
          {/* SECCIÓN 1: DATOS PERSONALES */}
          <section className="space-y-5">
            <h2 className="text-xs font-bold tracking-widest uppercase text-[#C5A059] border-b border-slate-100 pb-2">
              Datos Personales
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Nombres</label>
                <input 
                  type="text" 
                  disabled
                  value={user?.firstName || ""}
                  className="w-full border-b border-slate-100 py-2 text-sm bg-transparent text-slate-400 cursor-not-allowed" 
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Apellidos</label>
                <input 
                  type="text" 
                  disabled
                  value={user?.lastName || ""}
                  className="w-full border-b border-slate-100 py-2 text-sm bg-transparent text-slate-400 cursor-not-allowed" 
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Correo Electrónico</label>
              <input 
                type="email" 
                disabled
                value={user?.primaryEmailAddress?.emailAddress || ""}
                className="w-full border-b border-slate-100 py-2 text-sm bg-transparent text-slate-400 cursor-not-allowed" 
              />
              {/* Mensaje de contacto a soporte */}
              <p className="text-[10px] text-slate-400 font-medium italic pt-2 tracking-wide">
                * Para modificar estos datos, póngase en contacto con el equipo de soporte.
              </p>
            </div>
          </section>

          {/* SECCIÓN 2: SEGURIDAD */}
          <section className="space-y-5 pt-4">
            <h2 className="text-xs font-bold tracking-widest uppercase text-[#C5A059] border-b border-slate-100 pb-2">
              Seguridad
            </h2>
            
            <div className="flex flex-col gap-4 p-4 bg-slate-50 border border-slate-100 rounded-lg transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold tracking-widest uppercase text-slate-700">Contraseña de acceso</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Actualiza tus credenciales de seguridad corporativa.</p>
                </div>
                <button 
                  onClick={() => {
                    setCambiandoPass(!cambiandoPass);
                    setMensaje({texto: "", tipo: ""});
                  }}
                  className="text-[10px] font-bold tracking-widest uppercase text-[#1A1A1A] border border-[#1A1A1A] px-4 py-2 rounded hover:bg-[#1A1A1A] hover:text-white transition-colors"
                >
                  {cambiandoPass ? "Cancelar" : "Cambiar"}
                </button>
              </div>

              {/* CAMPOS DE CONTRASEÑA */}
              {cambiandoPass && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 animate-fadeIn">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Contraseña Actual</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full border-b border-slate-300 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-800" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Nueva Contraseña</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full border-b border-slate-300 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-800" 
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* MENSAJES DE ESTADO */}
          {mensaje.texto && (
            <div className={`p-4 rounded text-xs font-semibold tracking-wide ${mensaje.tipo === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
              {mensaje.tipo === 'success' ? '✓ ' : '⚠️ '} {mensaje.texto}
            </div>
          )}

          {/* BOTONES DE GUARDADO */}
          <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
            <button 
              onClick={() => router.push("/personal/dashboard")}
              className="px-6 py-2.5 text-[10px] font-bold tracking-widest uppercase text-slate-500 hover:text-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button 
              onClick={handleGuardarCambios}
              disabled={loading}
              className="px-6 py-2.5 bg-[#C5A059] text-white text-[10px] font-bold tracking-widest uppercase rounded shadow-sm hover:bg-[#b08d4b] transition-colors disabled:opacity-50"
            >
              {loading ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-4 border-t border-slate-100 text-center mt-auto">
        <p className="text-[9px] text-gray-400 uppercase tracking-[0.3em] select-none">
          ARICA &amp; ABOGADOS © 2026
        </p>
      </footer>
    </div>
  );
}