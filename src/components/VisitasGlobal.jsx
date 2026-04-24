import React, { useEffect, useState } from 'react';
import { getVisitasGlobal } from '../services/api';
import { 
  ClipboardList, Printer, FileText, HardHat, Box, 
  CheckSquare, ArrowLeft, Calendar, User, Search,
  Filter
} from 'lucide-react';
import './EstablecimientoDetail.css';

export default function VisitasGlobal({ filterCue, onBack }) {
  const [visitas, setVisitas] = useState([]);
  const [tipoFiltro, setTipoFiltro] = useState('TODOS');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getVisitasGlobal().then(data => {
      setVisitas(data);
      setLoading(false);
    });
  }, []);

  const filteredVisitas = visitas.filter(v => {
    const matchCue = filterCue ? v.cue_establecimiento === filterCue : true;
    const matchTipo = tipoFiltro === 'TODOS' ? true : v.tipo === tipoFiltro;
    return matchCue && matchTipo;
  });

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-orange-100 border-l-4 border-l-brand-orange">
        <div className="flex items-start gap-4">
          {onBack && (
            <button 
              onClick={onBack}
              className="p-3 rounded-2xl bg-gray-50 text-gray-400 hover:bg-brand-orange hover:text-white transition-all group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-black text-black tracking-tight leading-tight uppercase">
              Historial Cronológico
            </h2>
            <p className="text-[10px] font-black text-black/40 uppercase tracking-widest mt-1">
              Registro Centralizado de Actividad e Inspecciones
            </p>
          </div>
        </div>

        <button 
          onClick={() => window.print()}
          className="flex items-center justify-center gap-3 px-6 py-4 bg-brand-orange text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-orange-100"
        >
          <Printer size={18} />
          <span>Imprimir Reporte</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100">
              <h3 className="text-[10px] font-black text-black uppercase tracking-widest flex items-center gap-2">
                <Filter size={14} className="text-brand-orange" />
                Filtrar por Tipo
              </h3>
            </div>
            <div className="p-4 space-y-2">
              {[
                { id: 'TODOS', label: 'Todos los Registros', icon: <ClipboardList size={14} /> },
                { id: 'NOTA', label: 'Notas / Expedientes', icon: <FileText size={14} /> },
                { id: 'OBRA', label: 'Plan de Obras', icon: <HardHat size={14} /> },
                { id: 'PATRIMONIO', label: 'Bienes Patrimoniales', icon: <Box size={14} /> },
                { id: 'AUDITORIA', label: 'Auditorías de Campo', icon: <CheckSquare size={14} /> }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setTipoFiltro(opt.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    tipoFiltro === opt.id 
                      ? 'bg-brand-orange text-white shadow-md shadow-orange-100' 
                      : 'text-gray-400 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filterCue && (
            <div className="bg-orange-50 rounded-3xl p-6 border border-orange-100 space-y-2">
              <p className="text-[10px] font-black text-brand-orange uppercase tracking-widest">Filtrado por CUE</p>
              <p className="text-sm font-black text-black">{filterCue}</p>
            </div>
          )}
        </div>

        {/* Timeline Content */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="bg-white p-20 rounded-3xl border border-gray-100 text-center">
              <div className="w-10 h-10 border-4 border-gray-100 border-t-brand-orange rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Cargando registros...</p>
            </div>
          ) : filteredVisitas.length === 0 ? (
            <div className="bg-white p-20 rounded-3xl border border-gray-100 text-center">
              <Search size={40} className="text-gray-100 mx-auto mb-4" />
              <p className="text-gray-400 font-bold italic uppercase tracking-widest text-[10px]">No se encontraron registros para este filtro</p>
            </div>
          ) : (
            <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
              {filteredVisitas
                .sort((a,b) => new Date(b.fecha) - new Date(a.fecha))
                .map((v) => (
                <div key={v.id} className="relative group">
                  <div className={`absolute -left-[27px] top-1 w-4 h-4 rounded-full bg-white border-4 group-hover:scale-125 transition-transform z-10 shadow-sm ${
                    v.tipo === 'OBRA' ? 'border-emerald-500' : 
                    v.tipo === 'PATRIMONIO' ? 'border-indigo-500' : 
                    'border-brand-orange'
                  }`}></div>
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 group-hover:shadow-xl group-hover:shadow-orange-100/10 transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                      <div className="space-y-1">
                        <h4 className="text-sm font-black text-black group-hover:text-brand-orange transition-colors uppercase tracking-tight">{v.asunto}</h4>
                        <p className="text-[11px] font-bold text-gray-400">Escuela: <span className="text-black">{v.establecimiento_nombre || 'S/D'}</span></p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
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
                    <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-100 text-[10px] font-black text-black/40 uppercase tracking-widest">
                      <div className="flex items-center gap-1.5">
                        <User size={14} className="text-gray-300" /> {v.tecnico}
                      </div>
                      {v.expediente && (
                        <div className="flex items-center gap-1.5 text-brand-orange ml-auto">
                          <FileText size={14} /> Exp: {v.expediente}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
