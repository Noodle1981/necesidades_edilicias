import React, { useEffect, useState } from 'react';
import { 
  getVisitasByEstablecimiento, 
  getNotasByEstablecimiento,
  getSolicitudesDepositoByCUE,
  getInventarioPatrimonioByCUE,
  getEdificioByCUI,
  getEstablecimientosByCUI,
  getObrasByCUE
} from '../services/api';
import { 
  AlertTriangle, Plus, MapPin, ClipboardList, School, ArrowLeft, 
  Clock, ChevronUp, ChevronDown, FileText, Calendar, ChevronRight, 
  CheckCircle, Play, Package, Box, CheckSquare, X, RotateCcw, Lock,
  ExternalLink, Building2, UserCircle, HardHat
} from 'lucide-react';
import VisitaForm from './VisitaForm';
import './EstablecimientoDetail.css';
import fachadaImg from '../assets/escuela_fachada.png';
import planoImg from '../assets/plano_arquitectura.png';

export default function EstablecimientoDetail({ establecimiento, onBack, onViewVisitasGlobal, initialShowForm = false }) {
  const [activeTab, setActiveTab] = useState('resumen');
  const [showForm, setShowForm] = useState(initialShowForm);
  const [selectedNota, setSelectedNota] = useState(null); 
  const [expandedNotaId, setExpandedNotaId] = useState(null); // Acordeón de Notas
  const [filterStatus, setFilterStatus] = useState('TODOS'); // Filtro de Estado
  const [currentPage, setCurrentPage] = useState(1); // Paginación
  const [edificio, setEdificio] = useState(null);
  const [otrasEscuelas, setOtrasEscuelas] = useState([]);
  const [visitas, setVisitas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [obras, setObras] = useState([]); 
  const [inventario, setInventario] = useState([]);
  const [showObraForm, setShowObraForm] = useState(false); // Formulario de Obras
  const [refreshTrigger, setRefreshTrigger] = useState(0); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [eData, oData, vData, nData, sData, iData, obData] = await Promise.all([
          getEdificioByCUI(establecimiento.cui),
          getEstablecimientosByCUI(establecimiento.cui),
          getVisitasByEstablecimiento(establecimiento.cue),
          getNotasByEstablecimiento(establecimiento.cue),
          getSolicitudesDepositoByCUE(establecimiento.cue),
          getInventarioPatrimonioByCUE(establecimiento.cue),
          getObrasByCUE(establecimiento.cue)
        ]);
        
        setEdificio(eData);
        setOtrasEscuelas(oData.filter(e => e.cue !== establecimiento.cue));
        setVisitas(vData);
        setNotas(nData);
        setSolicitudes(sData);
        setInventario(iData);
        setObras(obData);
      } catch (error) {
        console.error("Error cargando detalles del edificio:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [establecimiento.cue, establecimiento.cui, refreshTrigger]);

  const handleSaveSuccess = () => {
    setShowForm(false);
    setSelectedNota(null);
    setRefreshTrigger(prev => prev + 1); 
  };

  const handleGenerarVisita = (nota) => {
    setSelectedNota(nota);
    setShowForm(true);
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Cargando información detallada...</p>
      </div>
    );
  }

  if (showForm) {
    return (
      <VisitaForm 
        establecimiento={establecimiento}
        presetNota={selectedNota}
        onSaveSuccess={handleSaveSuccess}
        onCancel={() => { setShowForm(false); setSelectedNota(null); }}
      />
    );
  }

  const currentYear = new Date().getFullYear().toString();
  const hasVisitsThisYear = visitas.some(v => v.fecha && v.fecha.startsWith(currentYear));

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-orange-100 border-l-4 border-l-brand-orange">
        <div className="flex items-start gap-4">
          <button 
            onClick={onBack}
            className="p-3 rounded-2xl bg-gray-50 text-gray-400 hover:bg-brand-orange hover:text-white transition-all group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl md:text-3xl font-black text-black tracking-tighter leading-tight">
                {establecimiento.establecimiento}
              </h1>
              {!hasVisitsThisYear && (
                <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2 py-1 rounded-lg border border-amber-200 uppercase tracking-widest flex items-center gap-1">
                  <AlertTriangle size={12} /> Requiere Visita 2024
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="bg-gray-100 text-gray-600 text-[10px] font-black px-3 py-1.5 rounded-xl border border-gray-200 uppercase tracking-widest">
                CUE: {establecimiento.cue}
              </span>
              <span className="bg-orange-50 text-brand-orange text-[10px] font-black px-3 py-1.5 rounded-xl border border-orange-100 uppercase tracking-widest">
                CUI: {establecimiento.cui || 'S/D'}
              </span>
            </div>
          </div>
        </div>
        
        <button 
          onClick={() => setShowForm(true)}
          className={`flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg bg-brand-orange text-white shadow-orange-200 hover:brightness-110 ${!hasVisitsThisYear ? 'pulse-alert' : ''}`}
        >
          <Plus size={18} />
          <span>Registrar Visita</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Sidebar Metadata - Left Side */}
        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
          
          {/* Institutional Info Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100">
              <h3 className="text-[10px] font-black text-black uppercase tracking-widest flex items-center gap-2">
                <Building2 size={14} className="text-brand-orange" />
                Institución
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Nivel / Modalidad</label>
                <p className="text-sm font-bold text-black">{establecimiento.nivel}</p>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Turnos</label>
                <p className="text-sm font-bold text-black">{establecimiento.turno}</p>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Matrícula Estimada</label>
                <p className="text-sm font-bold text-black">{establecimiento.matricula_2024 || 'Sin datos'}</p>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Directores</label>
                <div className="flex items-start gap-2 bg-gray-50 p-3 rounded-xl border border-gray-100 mt-1">
                  <UserCircle size={16} className="text-gray-400 mt-0.5" />
                  <pre className="text-[11px] font-bold text-gray-600 font-sans whitespace-pre-wrap">{establecimiento.directores || 'S/D'}</pre>
                </div>
              </div>
            </div>
          </div>

          {/* Location & Infrastructure Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100">
              <h3 className="text-[10px] font-black text-black uppercase tracking-widest flex items-center gap-2">
                <MapPin size={14} className="text-brand-orange" />
                Ubicación GPS
              </h3>
            </div>
            <div className="p-6 space-y-5">
              {edificio?.latitud && edificio?.longitud ? (
                <div className="space-y-4">
                  <div className="rounded-2xl overflow-hidden border border-gray-200 h-32 relative group">
                    <iframe 
                      title="Mapa Ubicación"
                      width="100%" height="100%" frameBorder="0" scrolling="no"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(edificio.longitud)-0.005},${Number(edificio.latitud)-0.005},${Number(edificio.longitud)+0.005},${Number(edificio.latitud)+0.005}&layer=mapnik&marker=${edificio.latitud},${edificio.longitud}`}
                    ></iframe>
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                  </div>
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${edificio.latitud},${edificio.longitud}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 bg-white border border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-colors"
                  >
                    <ExternalLink size={14} /> Abrir en Maps
                  </a>
                </div>
              ) : (
                <p className="text-xs text-gray-400 font-bold italic">Coordenadas no disponibles</p>
              )}

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-black/30 uppercase tracking-widest">Nomenclatura</span>
                  <span className="text-[10px] font-bold text-brand-orange bg-orange-50 px-2 py-0.5 rounded-lg border border-orange-100">{edificio?.nomenclatura || 'S/D'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-black/30 uppercase tracking-widest">Dirección</span>
                  <span className="text-[10px] font-bold text-gray-600 text-right max-w-[120px] truncate" title={edificio?.direccion}>{edificio?.direccion}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Shared Buildings Section */}
          {otrasEscuelas.length > 0 && (
            <div className="bg-amber-50/50 rounded-3xl shadow-sm border border-amber-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-amber-100">
                <h3 className="text-[10px] font-black text-amber-700 uppercase tracking-widest flex items-center gap-2">
                  <School size={14} />
                  CUI Compartido
                </h3>
              </div>
              <div className="p-4 space-y-2">
                {otrasEscuelas.map(e => (
                  <div key={e.cue} className="bg-white/80 p-3 rounded-xl border border-amber-100 flex flex-col gap-1">
                    <span className="text-[11px] font-black text-black leading-tight">{e.establecimiento}</span>
                    <span className="text-[9px] font-bold text-amber-600 uppercase tracking-widest">CUE: {e.cue}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Content Area - Right Side */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Tabs Navigation */}
          <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
            {[
              { id: 'resumen', label: 'Resumen' },
              { id: 'visitas', label: `Mantenimiento (${visitas.length})` },
              { id: 'modulos', label: `Módulos (${solicitudes.length})` },
              { id: 'obras', label: `Obras (${obras.length})` },
              { id: 'fotos', label: 'Planos/Fotos' },
              { id: 'patrimonio', label: `Patrimonio (${inventario.length})` }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTab === tab.id 
                    ? 'bg-brand-orange text-white shadow-md shadow-orange-100' 
                    : 'text-gray-400 hover:text-black hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Panes */}
          <div className="min-h-[400px]">
            {activeTab === 'resumen' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
                
                {/* Infrastructure Details */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-8">
                  <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center">
                      <Building2 size={16} />
                    </div>
                    Infraestructura Básica
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Conexión Gas</label>
                      <p className="text-sm font-bold text-black flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${edificio?.gas?.includes('SI') ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        {edificio?.gas || 'S/D'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Suministro Agua</label>
                      <p className="text-sm font-bold text-black flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${edificio?.agua?.includes('SI') ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        {edificio?.agua || 'S/D'}
                      </p>
                    </div>
                  </div>

                  {edificio?.superficie_terreno > 0 && (
                    <div className="pt-6 border-t border-gray-100 space-y-4">
                      <div className="flex justify-between items-end">
                        <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Ocupación del Terreno</label>
                        <span className="text-xs font-black text-black">{Math.round((edificio.superficie_edificada / edificio.superficie_terreno) * 100)}%</span>
                      </div>
                      <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-brand-orange rounded-full shadow-[0_0_12px_rgba(254,130,4,0.3)] transition-all duration-1000"
                          style={{ width: `${(edificio.superficie_edificada / edificio.superficie_terreno) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-brand-orange"></div>
                          <span className="text-[10px] font-bold text-black/60 uppercase tracking-tighter">Edificado: {edificio.superficie_edificada} m²</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                          <span className="text-[10px] font-bold text-black/60 uppercase tracking-tighter">Libre: {edificio.superficie_libre} m²</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Administrative Notes Summary */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <FileText size={16} />
                      </div>
                      Gestión Administrativa
                    </h3>
                    <div className="flex gap-1">
                      {['PENDIENTE', 'EN_PROGRESO', 'FINALIZADA'].map(status => {
                        const count = notas.filter(n => (n.estado || 'PENDIENTE') === status).length;
                        if (count === 0) return null;
                        return (
                          <span key={status} className={`text-[8px] font-black px-2 py-0.5 rounded-lg border ${
                            status === 'PENDIENTE' ? 'bg-red-50 text-red-600 border-red-100' :
                            status === 'EN_PROGRESO' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                            'bg-emerald-50 text-emerald-600 border-emerald-100'
                          }`}>
                            {count}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {notas.length === 0 ? (
                      <p className="text-xs text-gray-400 font-bold italic py-10 text-center">Sin expedientes registrados</p>
                    ) : (
                      notas.slice(0, 5).map(n => (
                        <div key={n.id} className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 group hover:border-brand-orange/30 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-black text-black group-hover:text-brand-orange transition-colors">{n.expediente}</span>
                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-widest ${
                              (n.estado || 'PENDIENTE') === 'PENDIENTE' ? 'bg-red-100 text-red-700' :
                              (n.estado || 'PENDIENTE') === 'EN_PROGRESO' ? 'bg-amber-100 text-amber-700' :
                              'bg-emerald-100 text-emerald-700'
                            }`}>
                              {n.estado || 'PENDIENTE'}
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-gray-500 line-clamp-1">{n.detalle}</p>
                        </div>
                      ))
                    )}
                  </div>
                  
                  {notas.length > 5 && (
                    <button 
                      onClick={() => setActiveTab('visitas')}
                      className="w-full py-3 text-[10px] font-black text-brand-orange uppercase tracking-widest hover:underline"
                    >
                      Ver todos los expedientes ({notas.length})
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Maintenance / Timeline Tab */}
            {activeTab === 'visitas' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 animate-in fade-in duration-300">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                    <ClipboardList size={18} className="text-brand-orange" />
                    Historial de Mantenimiento e Inspección
                  </h3>
                  <button 
                    onClick={() => onViewVisitasGlobal(establecimiento.cue)}
                    className="text-[10px] font-black text-brand-orange uppercase tracking-widest flex items-center gap-2 hover:underline"
                  >
                    Ver Vista Cronológica <ExternalLink size={12} />
                  </button>
                </div>

                <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
                  {visitas.length === 0 ? (
                    <p className="text-center py-20 text-gray-400 font-bold italic">No hay visitas registradas aún.</p>
                  ) : (
                    [...visitas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).map((v) => (
                      <div key={v.id} className="relative group">
                        <div className="absolute -left-[27px] top-1 w-4 h-4 rounded-full bg-white border-4 border-brand-orange group-hover:scale-125 transition-transform z-10 shadow-sm"></div>
                        <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 group-hover:bg-white group-hover:shadow-md group-hover:border-orange-100 transition-all">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                            <h4 className="text-sm font-black text-black group-hover:text-brand-orange transition-colors">{v.asunto}</h4>
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-black text-black/30 uppercase tracking-widest flex items-center gap-1">
                                <Calendar size={12} /> {v.fecha}
                              </span>
                              <span className={`text-[9px] font-black px-2 py-1 rounded-lg border uppercase tracking-widest ${
                                v.tipo === 'OBRA' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                v.tipo === 'PATRIMONIO' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                                'bg-gray-100 text-gray-600 border-gray-200'
                              }`}>
                                {v.tipo}
                              </span>
                            </div>
                          </div>
                          <p className="text-[13px] font-medium text-gray-600 leading-relaxed italic mb-4">"{v.comentarios}"</p>
                          <div className="flex items-center gap-2 pt-4 border-t border-gray-200/50 text-[10px] font-black text-black/40 uppercase tracking-widest">
                            <UserCircle size={14} /> Técnico: {v.tecnico}
                            {v.expediente && <span className="ml-auto text-brand-orange">Exp: {v.expediente}</span>}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Modules Tab */}
            {activeTab === 'modulos' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
                {solicitudes.length === 0 ? (
                  <div className="col-span-full bg-white p-20 rounded-3xl border border-gray-100 text-center">
                    <Package size={40} className="text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-400 font-bold italic">No hay solicitudes de módulos mobiliarios registradas.</p>
                  </div>
                ) : (
                  solicitudes.map(s => (
                    <div key={s.id} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <h4 className="text-sm font-black text-black uppercase tracking-tight">Solicitud {s.tipo_solicitud}</h4>
                          <p className="text-[10px] font-black text-black/30 uppercase tracking-widest">{s.fecha_solicitud} • Origen: {s.origen}</p>
                        </div>
                        <span className="bg-amber-50 text-amber-600 text-[9px] font-black px-2 py-1 rounded-lg border border-amber-100 uppercase tracking-widest">En Trámite</span>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[9px] font-black text-black/30 uppercase tracking-widest flex items-center gap-2"><Box size={12} /> Detalle de Items</label>
                        <div className="space-y-2">
                          {s.items.map((it, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                              <span className="text-[11px] font-bold text-gray-700">{it.articulo}</span>
                              <div className="flex items-center gap-3">
                                <span className="text-[10px] font-black text-black bg-white px-2 py-0.5 rounded-lg border border-gray-200">{it.cantidad} un.</span>
                                <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">{it.estado}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Obras Tab */}
            {activeTab === 'obras' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                    <HardHat size={18} className="text-brand-orange" />
                    Plan de Obras y Mejoras Edilicias
                  </h3>
                  <button 
                    onClick={() => setShowObraForm(!showObraForm)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      showObraForm ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-brand-orange text-white'
                    }`}
                  >
                    {showObraForm ? <X size={14} /> : <Plus size={14} />}
                    {showObraForm ? 'Cancelar' : 'Nueva Obra'}
                  </button>
                </div>

                {showObraForm && (
                  <div className="bg-emerald-50 p-8 rounded-3xl border-2 border-emerald-100 animate-in zoom-in-95 duration-300">
                    <h4 className="text-sm font-black text-emerald-800 uppercase tracking-tight mb-6">Registrar Nueva Intervención</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">Nombre de la Obra</label>
                        <input type="text" className="w-full bg-white border-emerald-100 rounded-xl px-4 py-2.5 text-xs font-bold focus:ring-emerald-500" placeholder="Ej: Refacción Cubiertas" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">Empresa Adjudicataria</label>
                        <input type="text" className="w-full bg-white border-emerald-100 rounded-xl px-4 py-2.5 text-xs font-bold focus:ring-emerald-500" placeholder="Nombre S.A." />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">Monto Total</label>
                        <input type="text" className="w-full bg-white border-emerald-100 rounded-xl px-4 py-2.5 text-xs font-bold focus:ring-emerald-500" placeholder="$ 0.000.000" />
                      </div>
                    </div>
                    <button className="mt-8 w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
                      💾 Guardar Plan de Obra
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {obras.length === 0 ? (
                    <div className="col-span-full bg-white p-20 rounded-3xl border border-gray-100 text-center">
                      <HardHat size={40} className="text-gray-200 mx-auto mb-4" />
                      <p className="text-gray-400 font-bold italic">No hay obras activas en este CUE.</p>
                    </div>
                  ) : (
                    obras.map(o => (
                      <div key={o.id} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6 group hover:border-brand-orange/30 transition-all">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-black text-black group-hover:text-brand-orange transition-colors uppercase tracking-tight">{o.nombre}</h4>
                          <span className={`text-[8px] font-black px-2 py-1 rounded-lg border uppercase tracking-widest ${
                            o.estado === 'EJECUCIÓN' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                          }`}>
                            {o.estado}
                          </span>
                        </div>
                        
                        <div className="flex gap-4 items-center">
                          <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-end">
                              <span className="text-[9px] font-black text-black/30 uppercase tracking-widest">Avance Físico</span>
                              <span className="text-[10px] font-black text-black">{o.avance_porcentaje}%</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${o.avance_porcentaje}%` }}></div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-black text-black/30 uppercase tracking-widest block">Monto</span>
                            <span className="text-sm font-black text-black">{o.monto}</span>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <span className="text-[8px] font-black text-black/30 uppercase tracking-widest block">Expediente Origen</span>
                            <span className="text-[10px] font-bold text-gray-600">{o.expediente_origen || 'S/D'}</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[8px] font-black text-black/30 uppercase tracking-widest block">Empresa</span>
                            <span className="text-[10px] font-bold text-gray-600 truncate block">{o.empresa}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Photos Tab */}
            {activeTab === 'fotos' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-black uppercase tracking-widest px-2">Fachada Institucional</h4>
                  <div className="bg-white p-3 rounded-3xl shadow-sm border border-gray-100 group">
                    <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
                      <img src={fachadaImg} alt="Fachada" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-black uppercase tracking-widest px-2">Plano de Arquitectura</h4>
                  <div className="bg-white p-3 rounded-3xl shadow-sm border border-gray-100 group">
                    <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 p-8">
                      <img src={planoImg} alt="Plano" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Patrimonio Tab */}
            {activeTab === 'patrimonio' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
                {inventario.length === 0 ? (
                  <div className="col-span-full bg-white p-20 rounded-3xl border border-gray-100 text-center">
                    <Box size={40} className="text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-400 font-bold italic">No hay inventario patrimonial registrado para este CUE.</p>
                  </div>
                ) : (
                  inventario.map(p => (
                    <div key={p.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4 flex flex-col group">
                      <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-orange-50 group-hover:text-brand-orange transition-colors">
                          <Package size={20} />
                        </div>
                        <span className={`text-[8px] font-black px-2 py-1 rounded-lg border uppercase tracking-widest ${
                          p.estado === 'BUENO' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                        }`}>
                          {p.estado}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-black text-black leading-tight mb-1">{p.articulo}</h4>
                        <p className="text-[9px] font-black text-black/30 uppercase tracking-widest">ID: {p.patrimonio_id}</p>
                      </div>
                      <div className="pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500">
                          <MapPin size={12} className="text-brand-orange" />
                          <span>{p.ubicacion || 'Sin ubicación'}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
