'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser, useClerk } from "@clerk/nextjs";

// Mock de la ficha del cliente
const getMockCliente = (dni: string) => ({
  nombres: "Carlos",
  apellidos: "Mendoza Rojas",
  documento: dni,
  email: "cmendoza@gmail.com",
  telefono: "+51 987 654 321",
  estado: "Activo",
  onedriveLink: "https://onedrive.live.com/",
  casos: [
    { id: 1, materia: "Civil - Obligación de Dar Suma de Dinero", expediente: "00123-2025-0-1801-JR-CI-01", estado: "En Trámite", color: "bg-emerald-500" },
    { id: 2, materia: "Civil - Embargo", expediente: "00145-2025-0-1801-JR-CI-03", estado: "Archivado", color: "bg-slate-400" }
  ]
});

export default function ClienteDetallePage() {
  const router = useRouter();
  const params = useParams();
  const dni = params.dni as string;
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const cliente = getMockCliente(dni);

  // Estados para el formulario estructurado de Requerimientos
  const [redactandoReq, setRedactandoReq] = useState<boolean>(false);
  const [expedienteReq, setExpedienteReq] = useState<string>(''); // Nuevo estado para el selector
  const [documentoReq, setDocumentoReq] = useState<string>('');
  const [plazoReq, setPlazoReq] = useState<string>('');
  const [mensajeReq, setMensajeReq] = useState<{texto: string, tipo: string}>({ texto: '', tipo: '' });
  const [loadingReq, setLoadingReq] = useState<boolean>(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuPerfilAbierto(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => { await signOut(); router.push("/sign-in"); };

  // Función para procesar el envío del formulario
  const handleEnviarRequerimiento = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validación de campos
    if (!expedienteReq) {
      setMensajeReq({ texto: "Debes seleccionar a qué expediente corresponde.", tipo: "error" });
      return;
    }
    if (!documentoReq.trim()) {
      setMensajeReq({ texto: "Debes especificar al menos un documento.", tipo: "error" });
      return;
    }
    
    setLoadingReq(true);
    setMensajeReq({ texto: '', tipo: '' });

    // Simulación de envío de datos
    setTimeout(() => {
      setLoadingReq(false);
      setRedactandoReq(false);
      setExpedienteReq('');
      setDocumentoReq('');
      setPlazoReq('');
      setMensajeReq({ texto: "Solicitud de documentos enviada con éxito.", tipo: "success" });
      
      setTimeout(() => setMensajeReq({ texto: '', tipo: '' }), 4000);
    }, 1200);
  };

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
          <button onClick={() => setMenuPerfilAbierto(!menuPerfilAbierto)} className="flex items-center gap-1.5 text-[10px] tracking-widest font-semibold uppercase text-slate-600 hover:text-[#C5A059] transition-colors py-1.5 px-4 border border-slate-200 rounded-md bg-white shadow-sm">
            <span>{user?.firstName || "Personal"}</span>
            <span className="text-[8px] text-slate-400 ml-1">{menuPerfilAbierto ? '▲' : '▼'}</span>
          </button>
          {menuPerfilAbierto && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg z-50 py-2 animate-fadeIn">
              <button onClick={() => router.push("/personal/perfil")} className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-slate-600 hover:bg-slate-50 hover:text-[#C5A059]">Configurar Perfil</button>
              <div className="h-px w-full bg-slate-100 my-1"></div>
              <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest font-semibold uppercase text-red-600 hover:bg-red-50">Cerrar Sesión</button>
            </div>
          )}
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="w-full max-w-5xl mx-auto px-6 py-10 flex-1 animate-fadeIn">
        <button onClick={() => router.push("/personal/clientes")} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-[#C5A059] transition-colors mb-8">
          <span>←</span> Regresar al Directorio
        </button>

        {/* CABECERA DE LA FICHA */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#C5A059]"></div>
          <div>
            <h1 className="text-2xl font-light tracking-widest uppercase text-slate-800">{cliente.apellidos}, {cliente.nombres}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-500 font-medium">
              <span className="flex items-center gap-1.5"><span className="text-[#C5A059]">DNI:</span> {cliente.documento}</span>
              <span className="text-slate-300">|</span>
              <span className="flex items-center gap-1.5"><span className="text-[#C5A059]">Email:</span> {cliente.email}</span>
              <span className="text-slate-300">|</span>
              <span className="flex items-center gap-1.5"><span className="text-[#C5A059]">Tel:</span> {cliente.telefono}</span>
            </div>
          </div>
          <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase shadow-sm ${cliente.estado === 'Activo' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
            Estado: {cliente.estado}
          </span>
        </div>

        {/* GRID DE MÓDULOS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* COLUMNA IZQUIERDA (Expedientes) */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <h2 className="text-xs font-bold tracking-widest uppercase text-slate-800">Expedientes / SINOE</h2>
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest bg-slate-50 px-3 py-1 rounded border border-slate-100">
                  {cliente.casos.length} Registros
                </span>
              </div>
              
              <div className="space-y-4">
                {cliente.casos.map(caso => (
                  <div key={caso.id} className="p-5 border border-slate-100 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#C5A059] tracking-wider mb-1.5">{caso.materia}</p>
                      <p className="text-[13px] text-slate-500 font-mono tracking-wide">{caso.expediente}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm mt-3 sm:mt-0">
                      <span className={`w-2 h-2 rounded-full ${caso.color}`}></span>
                      <span className="text-[9px] font-bold tracking-widest uppercase text-slate-600">
                        {caso.estado}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA (Bóveda + Formulario de Requerimientos) */}
          <div className="space-y-6">
            
            {/* Módulo 1: Bóveda Virtual */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex flex-col items-center text-center group">
              <div className="w-16 h-16 bg-[#F3F2F1] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0078D4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path>
                  <path d="M12 12v9"></path>
                  <path d="m8 17 4-4 4 4"></path>
                </svg>
              </div>
              <h2 className="text-xs font-bold tracking-widest uppercase text-slate-800 mb-2">Archivos del Cliente</h2>
              <p className="text-[11px] text-slate-400 mb-6">Accede a la bóveda en OneDrive para gestionar demandas y pruebas.</p>
              <a 
                href={cliente.onedriveLink} 
                target="_blank" 
                rel="noreferrer"
                className="w-full py-2.5 bg-[#0078D4] text-white text-[10px] font-bold tracking-widest uppercase rounded shadow-sm hover:bg-[#005A9E] transition-colors text-center"
              >
                Abrir Carpeta
              </a>
            </div>

            {/* Módulo 2: Requerimiento de Documentos Tipo Formulario */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 relative overflow-hidden">
              <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#C5A059]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                </svg>
                Requerir Documentación
              </h2>

              {!redactandoReq ? (
                <div className="animate-fadeIn">
                  <p className="text-[11px] text-slate-500 mb-5 leading-relaxed">
                    Solicita formalmente documentos específicos al cliente. Se generará una alerta en su portal de accesos.
                  </p>
                  <button 
                    onClick={() => {
                      setRedactandoReq(true);
                      setMensajeReq({texto: '', tipo: ''});
                    }}
                    className="w-full py-2.5 bg-white border border-slate-200 text-slate-700 text-[10px] font-bold tracking-widest uppercase rounded hover:border-[#C5A059] hover:text-[#C5A059] transition-colors shadow-sm"
                  >
                    Abrir Formulario
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnviarRequerimiento} className="animate-fadeIn space-y-4">
                  
                  {/* CAMPO 1: SELECTOR DE EXPEDIENTE */}
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold tracking-widest text-slate-400 uppercase">Expediente Asociado</label>
                    <select 
                      required
                      className="w-full border-b border-slate-200 py-1.5 text-[11px] bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-700 cursor-pointer"
                      value={expedienteReq}
                      onChange={(e) => setExpedienteReq(e.target.value)}
                    >
                      <option value="" disabled>Seleccione un expediente...</option>
                      {/* Mapeamos los casos que ya tiene el cliente para llenar el selector */}
                      {cliente.casos.map(caso => (
                        <option key={caso.id} value={caso.expediente}>
                          {caso.materia.split(' - ')[0]} - {caso.expediente}
                        </option>
                      ))}
                      <option value="general">Gestión General (Sin expediente específico)</option>
                    </select>
                  </div>

                  {/* CAMPO 2: DOCUMENTOS */}
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold tracking-widest text-slate-400 uppercase">Documento(s) Solicitado(s)</label>
                    <textarea 
                      rows={2}
                      required
                      placeholder="Ej: Copia Literal actualizada / Partida de Nacimiento original"
                      className="w-full border-b border-slate-200 py-1.5 text-xs bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors resize-none placeholder-slate-300 text-slate-700"
                      value={documentoReq}
                      onChange={(e) => setDocumentoReq(e.target.value)}
                    />
                  </div>

                  {/* CAMPO 3: PLAZO DE ENTREGA */}
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold tracking-widest text-slate-400 uppercase">Plazo Máximo de Entrega</label>
                    <input 
                      type="date"
                      className="w-full border-b border-slate-200 py-1.5 text-xs bg-transparent focus:outline-none focus:border-[#C5A059] transition-colors text-slate-600 cursor-pointer"
                      value={plazoReq}
                      onChange={(e) => setPlazoReq(e.target.value)}
                    />
                  </div>
                  
                  {mensajeReq.texto && mensajeReq.tipo === 'error' && (
                    <p className="text-[10px] text-red-500 font-medium">⚠️ {mensajeReq.texto}</p>
                  )}

                  {/* BOTONES DE ACCIÓN */}
                  <div className="flex gap-2 pt-2">
                    <button 
                      type="button"
                      onClick={() => {
                        setRedactandoReq(false);
                        setExpedienteReq('');
                        setDocumentoReq('');
                        setPlazoReq('');
                      }}
                      className="flex-1 py-2 bg-slate-100 text-slate-600 text-[10px] font-bold tracking-widest uppercase rounded hover:bg-slate-200 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit"
                      disabled={loadingReq}
                      className="flex-1 py-2 bg-[#1A1A1A] text-white text-[10px] font-bold tracking-widest uppercase rounded shadow-sm hover:bg-slate-800 transition-colors disabled:opacity-50"
                    >
                      {loadingReq ? 'Enviando...' : 'Emitir'}
                    </button>
                  </div>
                </form>
              )}

              {/* Mensaje de Éxito al cerrar el formulario */}
              {mensajeReq.texto && mensajeReq.tipo === 'success' && !redactandoReq && (
                <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded text-[10px] text-emerald-700 font-semibold tracking-wide text-center animate-fadeIn">
                  ✓ {mensajeReq.texto}
                </div>
              )}
            </div>

          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-4 border-t border-slate-100 text-center mt-auto">
        <p className="text-[9px] text-gray-400 uppercase tracking-[0.3em] select-none">ARICA &amp; ABOGADOS © 2026</p>
      </footer>
    </div>
  );
}