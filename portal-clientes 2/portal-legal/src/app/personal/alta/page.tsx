'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useClerk } from "@clerk/nextjs";

export default function AdminPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Estados y ref para el menú desplegable del usuario
  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Efecto para cerrar el menú si se hace clic afuera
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

  const handleRegistroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeExito('');
    setMensajeError('');

    if (dni.length < 8 || dni.length > 9) {
      setMensajeError('El documento de identidad debe contener 8 dígitos (DNI) o 9 dígitos (CE).');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/crear-cliente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni, email, firstName, lastName }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMensajeExito(`¡Éxito! El documento de identidad ${dni} ha sido registrado correctamente.`);
        setDni('');
        setEmail('');
        setFirstName('');
        setLastName('');
      } else {
        setMensajeError(data.error || 'Ocurrió un error inesperado al registrar.');
      }
    } catch (err) {
      setMensajeError('Error de red o caída de comunicación con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  if (!isMounted || !isLoaded) return <div className="min-h-screen bg-[#FDFDFD]" />;

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#C5A059]/20">
      
      {/* HEADER ESTÁNDAR CORPORATIVO (Fondo ancho completo para evitar bordes cortados) */}
      <header className="w-full bg-white border-b border-slate-100 shadow-sm z-10 relative">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          
          {/* IZQUIERDA: Etiqueta del Panel + Identidad Visual */}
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

          {/* DERECHA: Menú desplegable del usuario */}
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

        </div>
      </header>

      {/* CONTENIDO PRINCIPAL ANCLADO A LA PÁGINA */}
      <main className="w-full max-w-3xl mx-auto px-6 py-10 flex-1 animate-fadeIn">
        
        {/* BOTÓN REGRESAR ANCLADO A LA ESTRUCTURA */}
        <button 
          onClick={() => router.push("/personal/dashboard")}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-[#C5A059] transition-colors mb-8"
        >
          <span>←</span> Regresar al Centro de Mando
        </button>

        {/* CABECERA DE LA SECCIÓN */}
        <div className="space-y-1 border-b border-slate-100 pb-6 mb-8">
          <h1 className="text-2xl font-light tracking-widest uppercase text-slate-800">
            Alta de Nuevo Cliente
          </h1>
          <p className="text-xs text-slate-400 font-light italic">
            Genera nuevas credenciales de acceso al portal.
          </p>
        </div>

        {/* TARJETA DEL FORMULARIO */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6 relative overflow-hidden">
          
          {/* Detalle visual sutil */}
          <div className="absolute top-0 left-0 w-full h-1 bg-[#1A1A1A]"></div>

          <form className="space-y-6 pt-2" onSubmit={handleRegistroSubmit}>
            
            {/* NOMBRES Y APELLIDOS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Nombres</label>
                <input type="text" required placeholder="Nombres" className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] placeholder-slate-300 transition-colors" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">Apellidos</label>
                <input type="text" required placeholder="Apellidos" className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] placeholder-slate-300 transition-colors" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>

            {/* DOCUMENTO DE IDENTIDAD (DNI / CE) */}
            <div className="space-y-1 pt-2">
              <label className="block text-[10px] font-semibold tracking-widest text-[#C5A059] uppercase">Documento de Identidad (DNI / CE)</label>
              <input type="text" required maxLength={9} placeholder="Ej. 43342434" className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] placeholder-slate-300 tracking-wide transition-colors" value={dni} onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))} />
            </div>

            {/* CORREO ELECTRÓNICO */}
            <div className="space-y-1 pt-2">
              <label className="block text-[10px] font-semibold tracking-widest text-[#C5A059] uppercase">Correo Electrónico</label>
              <input type="email" required placeholder="cliente@ejemplo.com" className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] placeholder-slate-300 transition-colors" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            {/* ALERTAS */}
            {mensajeExito && (
              <div className="text-xs font-medium text-emerald-600 bg-emerald-50 p-4 rounded border border-emerald-100 animate-fadeIn">✓ {mensajeExito}</div>
            )}

            {mensajeError && (
              <div className="text-xs font-medium text-red-500 bg-red-50 p-4 rounded border border-red-100">⚠️ {mensajeError}</div>
            )}

            {/* BOTÓN ALINEADO A LA DERECHA ESTILO PERFIL */}
            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button type="submit" disabled={loading} className="px-8 py-3 bg-[#1A1A1A] text-white text-[10px] font-bold tracking-widest uppercase rounded shadow-sm hover:bg-slate-800 transition-colors disabled:opacity-50">
                {loading ? 'Procesando...' : 'Emitir Acceso'}
              </button>
            </div>
            
          </form>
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