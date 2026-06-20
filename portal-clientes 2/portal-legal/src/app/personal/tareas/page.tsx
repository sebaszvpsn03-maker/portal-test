'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useClerk } from "@clerk/nextjs";

// --- INTERFACES ---
interface Tarea {
  id: string;
  descripcion: string;
  responsable: string;
  fechaLimite: string;
  clienteAsociado: string;
  expedienteAsociado: string;
  estado: 'pendiente' | 'en_proceso' | 'concluida';
  fechaConclusion?: string;
}

interface MiembroPersonal {
  id: string;
  nombre: string;
  rol: string;
}

interface ExpedienteSimplificado {
  id: string;
  numero: string;
  materia: string;
}

interface ClienteConExpedientes {
  id: string;
  nombreCompleto: string;
  expedientes: ExpedienteSimplificado[];
}

// --- DATOS MOCK ACTUALIZADOS (Fechas en DD/MM/AAAA y Expedientes limpios) ---
const mockPersonal: MiembroPersonal[] = [
  { id: 'usr_1', nombre: 'Sebastian Zapata', rol: 'Asistente Legal' },
  { id: 'usr_2', nombre: 'Lucía Fernández', rol: 'Asistente Legal' },
  { id: 'usr_3', nombre: 'Carlos Medina', rol: 'Abogado Asociado' },
];

const mockClientes: ClienteConExpedientes[] = [
  {
    id: 'c_1',
    nombreCompleto: 'Carlos Mendoza Rojas',
    expedientes: [
      { id: 'exp_1', numero: '00123-2025-0-1801-JR-CI-01', materia: 'Civil - Obligación de Dar Suma de Dinero' },
      { id: 'exp_2', numero: '00145-2025-0-1801-JR-CI-03', materia: 'Civil - Embargo' }
    ]
  },
  {
    id: 'c_2',
    nombreCompleto: 'Valeria Campos Silva',
    expedientes: [
      { id: 'exp_3', numero: '00552-2026-0-1801-JR-FC-02', materia: 'Familia - Alimentos' }
    ]
  },
  {
    id: 'c_3',
    nombreCompleto: 'Andrea Gómez Paz',
    expedientes: [
      { id: 'exp_4', numero: '00890-2025-0-1801-JR-FC-05', materia: 'Familia - Tenencia' }
    ]
  }
];

const mockTareasActivas: Tarea[] = [
  {
    id: 't_001',
    descripcion: 'Revisar Copia Literal de la propiedad matriz para demanda civil.',
    responsable: 'Lucía Fernández',
    fechaLimite: '02/06/2026',
    clienteAsociado: 'Carlos Mendoza Rojas',
    expedienteAsociado: '00123-2025-0-1801-JR-CI-01',
    estado: 'en_proceso'
  },
  {
    id: 't_002',
    descripcion: 'Redactar escrito de apersonamiento y subrogación.',
    responsable: 'Carlos Medina',
    fechaLimite: '30/05/2026',
    clienteAsociado: 'Valeria Campos Silva',
    expedienteAsociado: '00552-2026-0-1801-JR-FC-02',
    estado: 'pendiente'
  }
];

const mockTareasConcluidas: Tarea[] = [
  {
    id: 't_003',
    descripcion: 'Preparar carpeta para audiencia de conciliación.',
    responsable: 'Sebastian Zapata',
    fechaLimite: '25/05/2026',
    clienteAsociado: 'Andrea Gómez Paz',
    expedienteAsociado: '00890-2025-0-1801-JR-FC-05',
    estado: 'concluida',
    fechaConclusion: '25/05/2026'
  }
];

export default function GestionTareasPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  // ESTADOS DEL BANNER
  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // ESTADOS DEL FORMULARIO DE ASIGNACIÓN
  const [nuevaTareaDesc, setNuevaTareaDesc] = useState('');
  const [responsableId, setResponsableId] = useState('');
  const [clienteSeleccionadoId, setClienteSeleccionadoId] = useState('');
  const [expedienteSeleccionadoId, setExpedienteSeleccionadoId] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');
  const [loading, setLoading] = useState(false);

  // Filtrar los expedientes dinámicamente según el cliente elegido
  const expedientesDisponibles = mockClientes.find(c => c.id === clienteSeleccionadoId)?.expedientes || [];

  // PROTECCIÓN Y EVENTOS
  useEffect(() => {
    if (isLoaded && !isSignedIn) router.push("/sign-in");
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuPerfilAbierto(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => { await signOut(); router.push("/sign-in"); };

  const handleAsignarTarea = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulación de envío a BD
    setTimeout(() => {
      alert("Tarea asignada y vinculada al expediente correctamente.");
      setNuevaTareaDesc('');
      setResponsableId('');
      setClienteSeleccionadoId('');
      setExpedienteSeleccionadoId('');
      setFechaLimite('');
      setLoading(false);
    }, 1200);
  };

  if (!isLoaded || !isSignedIn) return <div className="min-h-screen bg-[#FDFDFD]" />;

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#C5A059]/20">
      
      {/* HEADER ESTÁNDAR CORPORATIVO */}
      <header className="w-full bg-white border-b border-slate-100 shadow-sm z-10 relative">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="bg-[#1A1A1A] text-[#C5A059] text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded shadow-sm">
              Panel Interno
            </div>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-6 cursor-pointer" onClick={() => router.push('/personal/dashboard')}>
              <img src="/logo-arica.png" alt="Logo Arica & Abogados" className="h-8 w-auto object-contain" />
              <p className="text-[12px] tracking-[0.2em] text-slate-500 hidden sm:block font-medium" style={{ fontFamily: 'Copperplate, fantasy' }}>
                ARICA &amp; ABOGADOS
              </p>
            </div>
          </div>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuPerfilAbierto(!menuPerfilAbierto)} className="flex items-center gap-1.5 text-[10px] tracking-widest font-semibold uppercase text-slate-600 hover:text-[#C5A059] transition-colors py-1.5 px-4 border border-slate-200 rounded-md bg-white shadow-sm">
              <span>{user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : "Personal"}</span>
              <span className="text-[8px] text-slate-400 ml-1">{menuPerfilAbierto ? '▲' : '▼'}</span>
            </button>
            {menuPerfilAbierto && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg z-50 py-2 animate-fadeIn">
                <button onClick={() => router.push("/personal/perfil")} className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-slate-600 hover:bg-slate-50 hover:text-[#C5A059] transition-colors">Configurar Perfil</button>
                <div className="h-px w-full bg-slate-100 my-1"></div>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-red-600 hover:bg-red-50 transition-colors">Cerrar Sesión</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="w-full max-w-7xl mx-auto px-6 py-10 flex-1 animate-fadeIn">
        <button onClick={() => router.push("/personal/dashboard")} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-[#C5A059] transition-colors mb-8">
          <span>←</span> Regresar al Centro de Mando
        </button>

        <div className="mb-10">
          <h1 className="text-2xl font-light tracking-widest uppercase text-slate-800">Gestión de Pendientes</h1>
          <p className="text-xs text-slate-400 font-light italic mt-1">Asignación y seguimiento de tareas del equipo legal.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* COLUMNA IZQUIERDA: LISTAS DE TAREAS */}
          <div className="lg:col-span-2 space-y-10">
            <section className="space-y-4">
              <div className="flex items-center space-x-3">
                <h2 className="text-[11px] font-bold tracking-[0.2em] text-[#C5A059] uppercase flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  Tareas en Proceso
                </h2>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-200 to-transparent"></div>
              </div>

              <div className="space-y-4">
                {mockTareasActivas.map((tarea) => (
                  <div key={tarea.id} className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 hover:border-[#C5A059]/40 transition-colors flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <p className="text-sm font-semibold text-slate-800 leading-snug">{tarea.descripcion}</p>
                      
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5 text-[#C5A059]">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18" />
                        </svg>
                        <span>Caso: <strong className="font-semibold text-slate-700">{tarea.clienteAsociado}</strong> — <span className="text-slate-400 font-mono text-xs">{tarea.expedienteAsociado}</span></span>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded">👤 {tarea.responsable}</span>
                        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-red-500 bg-red-50 border border-red-100 px-2.5 py-1 rounded">Vence: {tarea.fechaLimite}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-start sm:justify-end border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-4">
                      <button className="text-[10px] font-bold tracking-widest uppercase text-slate-400 border border-slate-200 px-4 py-2 rounded hover:bg-[#C5A059] hover:text-white hover:border-[#C5A059] transition-all whitespace-nowrap">Marcar Concluida</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center space-x-3">
                <h2 className="text-[11px] font-bold tracking-[0.2em] text-slate-400 uppercase flex items-center gap-2">
                  <span className="text-emerald-500">✓</span> Últimas Tareas Concluidas
                </h2>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-200 to-transparent"></div>
              </div>

              <div className="space-y-3">
                {mockTareasConcluidas.map((tarea) => (
                  <div key={tarea.id} className="bg-slate-50 border border-slate-100 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 opacity-80">
                    <div>
                      <p className="text-[13px] font-medium text-slate-600 line-through decoration-slate-300">{tarea.descripcion}</p>
                      <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">
                        Cerrado por: <span className="font-bold">{tarea.responsable}</span> • {tarea.clienteAsociado} <span className="font-mono lowercase text-slate-400">({tarea.expedienteAsociado})</span>
                      </p>
                    </div>
                    <span className="text-[9px] font-bold tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded uppercase whitespace-nowrap">{tarea.fechaConclusion}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* COLUMNA DERECHA: ASIGNAR TAREA (Campos anidados y obligatorios) */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-7 sticky top-8">
              <div className="border-b border-slate-100 pb-4 mb-6">
                <h3 className="text-sm font-bold tracking-widest uppercase text-slate-800 flex items-center gap-2">
                  <span className="text-[#C5A059]">+</span> Asignar Tarea
                </h3>
              </div>

              <form onSubmit={handleAsignarTarea} className="space-y-5">
                
                {/* 1. RESPONSABLE (PERSONAL) */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold tracking-widest text-slate-500 uppercase">Delegar a</label>
                  <select 
                    required
                    className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-700 cursor-pointer"
                    value={responsableId}
                    onChange={(e) => setResponsableId(e.target.value)}
                  >
                    <option value="" disabled>Seleccione un miembro...</option>
                    {mockPersonal.map(miembro => (
                      <option key={miembro.id} value={miembro.id}>{miembro.nombre} ({miembro.rol})</option>
                    ))}
                  </select>
                </div>

                {/* 2. SELECTOR DE CLIENTE (OBLIGATORIO) */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold tracking-widest text-[#C5A059] uppercase">Cliente afectado</label>
                  <select 
                    required
                    className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-700 cursor-pointer"
                    value={clienteSeleccionadoId}
                    onChange={(e) => {
                      setClienteSeleccionadoId(e.target.value);
                      setExpedienteSeleccionadoId(''); // Resetear el expediente si cambian de cliente
                    }}
                  >
                    <option value="" disabled>Seleccione un cliente...</option>
                    {mockClientes.map(cliente => (
                      <option key={cliente.id} value={cliente.id}>{cliente.nombreCompleto}</option>
                    ))}
                  </select>
                </div>

                {/* 3. SELECTOR DE EXPEDIENTE (DINÁMICO Y OBLIGATORIO - SOLICITADO POR EL USUARIO) */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold tracking-widest text-[#C5A059] uppercase">Expediente de destino</label>
                  <select 
                    required
                    disabled={!clienteSeleccionadoId}
                    className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed font-mono"
                    value={expedienteSeleccionadoId}
                    onChange={(e) => setExpedienteSeleccionadoId(e.target.value)}
                  >
                    <option value="" disabled>
                      {clienteSeleccionadoId ? "Seleccione el expediente..." : "Primero elija un cliente..."}
                    </option>
                    {expedientesDisponibles.map(exp => (
                      <option key={exp.id} value={exp.id}>
                        {exp.numero}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 4. DESCRIPCIÓN */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold tracking-widest text-slate-500 uppercase">Descripción de la Tarea</label>
                  <textarea 
                    required
                    rows={3}
                    placeholder="Ej. Revisar la tacha procesal u oposición..."
                    className="w-full border-b border-slate-200 py-2 text-xs bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors resize-none placeholder-slate-300 text-slate-700"
                    value={nuevaTareaDesc}
                    onChange={(e) => setNuevaTareaDesc(e.target.value)}
                  />
                </div>

                {/* 5. FECHA LÍMITE */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold tracking-widest text-slate-500 uppercase">Fecha Límite</label>
                  <input 
                    type="date"
                    required
                    className="w-full border-b border-slate-200 py-2 text-sm bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-600 cursor-pointer font-mono"
                    value={fechaLimite}
                    onChange={(e) => setFechaLimite(e.target.value)}
                  />
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#1A1A1A] text-white text-[10px] font-bold tracking-widest uppercase rounded shadow-sm hover:bg-slate-800 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {loading ? 'Asignando...' : 'Asignar Nueva Tarea'}
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-6 py-4 border-t border-slate-100 text-center mt-auto">
        <p className="text-[9px] text-gray-400 uppercase tracking-[0.3em] select-none">ARICA &amp; ABOGADOS © 2026</p>
      </footer>
    </div>
  );
}