'use client';

import { useUser, useClerk } from "@clerk/nextjs";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function PersonalDashboardPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();

  // Menú de perfil del personal
  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuPerfilAbierto(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => { 
    await signOut(); 
    router.push("/sign-in"); 
  };

  if (!isLoaded || !isSignedIn) return <div className="min-h-screen bg-[#FDFDFD]" />;

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] font-sans selection:bg-[#C5A059]/20 flex flex-col">
      
      {/* HEADER OPERATIVO */}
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

        {/* DERECHA: Estado y Controles del Usuario */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuPerfilAbierto(!menuPerfilAbierto)}
            className="flex items-center gap-1.5 text-[10px] tracking-widest font-semibold uppercase text-slate-600 hover:text-[#C5A059] transition-colors py-1.5 px-4 border border-slate-200 rounded-md bg-white shadow-sm"
          >
            <span>{user?.firstName || "Personal"}</span>
            <span className="text-[8px] text-slate-400 ml-1">{menuPerfilAbierto ? '▲' : '▼'}</span>
          </button>

          {menuPerfilAbierto && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg z-50 py-2 animate-fadeIn">
              <button 
                onClick={() => router.push("/personal/perfil")} 
                className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-slate-600 hover:bg-slate-50 hover:text-[#C5A059] transition-colors"
              >
                Configurar Perfil
              </button>
              
              <div className="h-px w-full bg-slate-100 my-1"></div>
              
              <button 
                onClick={handleLogout} 
                className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-red-600 hover:bg-red-50 transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>

      </header>

      {/* CENTRO DE MANDO */}
      <main className="w-full max-w-6xl mx-auto px-6 py-12 space-y-10 flex-1 animate-fadeIn">
        
        {/* SALUDO */}
        <div className="space-y-1 text-center sm:text-left border-b border-slate-100 pb-8">
          <h1 className="text-2xl font-light tracking-widest uppercase text-slate-800">
            Bienvenido, {user?.firstName || "Equipo"}
          </h1>
          <p className="text-xs text-slate-400 font-light italic">
            Centro de control y gestión operativa del estudio.
          </p>
        </div>

        {/* BOTONES DE ACCIÓN PRINCIPALES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* TARJETA 1: IR A LA TABLA DE CLIENTES */}
          <div 
            onClick={() => router.push("/personal/clientes")}
            className="group cursor-pointer bg-white border border-slate-200 rounded-2xl p-8 shadow-sm hover:shadow-md hover:border-[#C5A059] transition-all flex flex-col items-center text-center space-y-4"
          >
            <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-600 group-hover:bg-[#C5A059]/10 group-hover:text-[#C5A059] transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xs font-bold tracking-widest uppercase text-slate-800 mb-1">Directorio de Clientes</h3>
              <p className="text-[11px] text-slate-500 font-light">Buscar clientes, revisar contacto y ver expedientes activos.</p>
            </div>
          </div>

          {/* TARJETA 2: GESTIÓN DE PENDIENTES */}
          <div 
            onClick={() => router.push("/personal/tareas")}
            className="group cursor-pointer bg-white border border-slate-200 rounded-2xl p-8 shadow-sm hover:shadow-md hover:border-[#C5A059] transition-all flex flex-col items-center text-center space-y-4"
          >
            <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-600 group-hover:bg-[#C5A059]/10 group-hover:text-[#C5A059] transition-colors relative">
              {/* Indicador sutil de tareas activas */}
              <span className="absolute top-0 right-0 w-3 h-3 bg-amber-500 border-2 border-white rounded-full"></span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xs font-bold tracking-widest uppercase text-slate-800 mb-1">Gestión de Pendientes</h3>
              <p className="text-[11px] text-slate-500 font-light">Asignar, revisar y administrar tareas operativas del equipo legal.</p>
            </div>
          </div>

          {/* TARJETA 3: DAR DE ALTA */}
          <div 
            onClick={() => router.push("/personal/alta")}
            className="group cursor-pointer bg-[#1A1A1A] border border-[#1A1A1A] rounded-2xl p-8 shadow-md hover:bg-slate-800 transition-all flex flex-col items-center text-center space-y-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#C5A059] opacity-10 rounded-bl-full"></div>
            <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center text-[#C5A059] group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <div>
              <h3 className="text-xs font-bold tracking-widest uppercase text-white mb-1">Dar de Alta Cliente</h3>
              <p className="text-[11px] text-slate-400 font-light">Generar credenciales y crear nuevo acceso al portal.</p>
            </div>
          </div>

        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-6 py-4 border-t border-slate-100 text-center mt-auto">
        <p className="text-[9px] text-gray-400 uppercase tracking-[0.3em] select-none">
          ARICA &amp; ABOGADOS © 2026
        </p>
      </footer>
    </div>
  );
}