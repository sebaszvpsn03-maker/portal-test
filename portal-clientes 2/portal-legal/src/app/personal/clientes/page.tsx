'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useClerk } from "@clerk/nextjs";

// Datos ficticios actualizados (con teléfono y sin expediente principal)
const mockClientes = [
  { id: 1, nombres: "Carlos", apellidos: "Mendoza Rojas", documento: "45321890", email: "cmendoza@gmail.com", telefono: "+51 987 654 321", estado: "Activo" },
  { id: 2, nombres: "Valeria", apellidos: "Campos Silva", documento: "72145698", email: "valeria.campos@outlook.com", telefono: "+51 912 345 678", estado: "Activo" },
  { id: 3, nombres: "Luis", apellidos: "Ramírez Ortiz", documento: "09876543", email: "lramirez@empresa.pe", telefono: "+51 999 888 777", estado: "Inactivo" },
  { id: 4, nombres: "Andrea", apellidos: "Gómez Paz", documento: "41238877", email: "agomezp@gmail.com", telefono: "+51 945 612 378", estado: "Activo" },
];

export default function DirectorioClientesPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const [busqueda, setBusqueda] = useState('');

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

  const clientesFiltrados = mockClientes.filter(cliente => 
    cliente.nombres.toLowerCase().includes(busqueda.toLowerCase()) ||
    cliente.apellidos.toLowerCase().includes(busqueda.toLowerCase()) ||
    cliente.documento.includes(busqueda)
  );

  if (!isLoaded || !isSignedIn) return <div className="min-h-screen bg-[#FDFDFD]" />;

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#C5A059]/20">
      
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
              <button onClick={() => router.push("/personal/perfil")} className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-slate-600 hover:bg-slate-50 hover:text-[#C5A059] transition-colors">
                Configurar Perfil
              </button>
              <div className="h-px w-full bg-slate-100 my-1"></div>
              <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-red-600 hover:bg-red-50 transition-colors">
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="w-full max-w-6xl mx-auto px-6 py-10 flex-1 animate-fadeIn">
        <button onClick={() => router.push("/personal/dashboard")} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-[#C5A059] transition-colors mb-8">
          <span>←</span> Regresar al Centro de Mando
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-100 pb-6 mb-8 gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-light tracking-widest uppercase text-slate-800">Directorio de Clientes</h1>
            <p className="text-xs text-slate-400 font-light italic">Gestión de clientes y expedientes.</p>
          </div>
          <div className="w-full md:w-80 relative">
            <input type="text" placeholder="Buscar por DNI o apellidos..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="w-full border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm bg-white focus:outline-none focus:border-[#C5A059] placeholder-slate-300 transition-colors shadow-sm" />
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-slate-400 absolute left-3.5 top-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#C5A059]"></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="py-4 px-6 text-[10px] font-bold tracking-widest text-slate-500 uppercase">Cliente</th>
                  <th className="py-4 px-6 text-[10px] font-bold tracking-widest text-slate-500 uppercase">DNI / CE</th>
                  <th className="py-4 px-6 text-[10px] font-bold tracking-widest text-slate-500 uppercase">Contacto</th>
                  <th className="py-4 px-6 text-[10px] font-bold tracking-widest text-slate-500 uppercase">Estado</th>
                  <th className="py-4 px-6 text-[10px] font-bold tracking-widest text-slate-500 uppercase text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientesFiltrados.length > 0 ? (
                  clientesFiltrados.map((cliente) => (
                    <tr key={cliente.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="py-4 px-6">
                        <p className="text-sm font-semibold text-slate-800">{cliente.apellidos}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{cliente.nombres}</p>
                      </td>
                      <td className="py-4 px-6"><span className="font-mono text-sm text-slate-600 tracking-wide">{cliente.documento}</span></td>
                      <td className="py-4 px-6">
                        <p className="text-[11px] text-slate-600 font-medium">{cliente.telefono}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{cliente.email}</p>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${cliente.estado === 'Activo' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                          {cliente.estado}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {/* El botón ahora redirige a la ficha única del cliente usando su DNI */}
                        <button onClick={() => router.push(`/personal/clientes/${cliente.documento}`)} className="text-[10px] font-bold uppercase tracking-widest text-[#C5A059] opacity-0 group-hover:opacity-100 transition-opacity border border-[#C5A059] px-3 py-1.5 rounded hover:bg-[#C5A059] hover:text-white">
                          Gestionar
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={5} className="py-12 text-center text-sm text-slate-400 italic">No se encontraron clientes con esos parámetros.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-6 py-4 border-t border-slate-100 text-center mt-auto">
        <p className="text-[9px] text-gray-400 uppercase tracking-[0.3em] select-none">ARICA &amp; ABOGADOS © 2026</p>
      </footer>
    </div>
  );
}