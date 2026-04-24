import React, { useState, useEffect } from 'react'
import MinistryLayout from './components/MinistryLayout'
import EstablecimientosTable from './components/EstablecimientosTable'
import EstablecimientoDetail from './components/EstablecimientoDetail'
import { getObras } from './services/api'
import VisitasGlobal from './components/VisitasGlobal'
import { HardHat, Info, LayoutGrid, Calendar, Building2, TrendingUp, AlertTriangle } from 'lucide-react'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('establecimientos');
  const [selectedEstablecimiento, setSelectedEstablecimiento] = useState(null);
  const [obras, setObras] = useState([]);
  const [visitaFilterCue, setVisitaFilterCue] = useState(null); 

  useEffect(() => {
    if (currentView === 'obras') {
      getObras().then(setObras);
    }
  }, [currentView]);

  const [autoShowForm, setAutoShowForm] = useState(false);

  const handleDetailsView = (est, openForm = false) => {
    setSelectedEstablecimiento(est);
    setAutoShowForm(openForm);
    setCurrentView('detalle');
  };

  return (
    <MinistryLayout currentView={currentView} onNavigate={setCurrentView}>
      
      {/* Principal View: Table of Establishments */}
      {currentView === 'establecimientos' && (
        <div className="w-full px-4 md:px-6">
          <EstablecimientosTable onViewDetails={handleDetailsView} />
        </div>
      )}

      {/* Detail View: Single Establishment */}
      {currentView === 'detalle' && selectedEstablecimiento && (
        <div className="w-full px-4 md:px-6">
          <EstablecimientoDetail 
            establecimiento={selectedEstablecimiento} 
            initialShowForm={autoShowForm}
            onBack={() => { setCurrentView('establecimientos'); setAutoShowForm(false); }} 
            onViewVisitasGlobal={(cue) => { setVisitaFilterCue(cue); setCurrentView('visitas'); }}
          />
        </div>
      )}

      {/* Maintenance History View */}
      {currentView === 'visitas' && (
        <div className="w-full px-4 md:px-6">
          <VisitasGlobal 
            filterCue={visitaFilterCue} 
            onBack={() => { 
              if (visitaFilterCue) {
                setCurrentView('detalle'); 
              } else {
                setCurrentView('establecimientos');
              }
              setVisitaFilterCue(null); 
            }} 
          />
        </div>
      )}

      {/* Global Obras Panel */}
      {currentView === 'obras' && (
        <div className="w-full px-4 md:px-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="flex items-center gap-4 bg-white p-8 rounded-[2rem] shadow-sm border border-orange-100 border-l-4 border-l-brand-orange">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 text-brand-orange flex items-center justify-center shadow-inner">
              <HardHat size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-black tracking-tight leading-tight uppercase">Panel General de Obras</h2>
              <p className="text-[10px] font-black text-black/40 uppercase tracking-widest mt-1">Monitoreo de Infraestructura y Mejoras Edilicias Activas</p>
            </div>
          </div>

          {obras.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100">
              <div className="w-12 h-12 border-4 border-gray-100 border-t-brand-orange rounded-full animate-spin mb-4"></div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Sincronizando Plan de Obras...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
              {obras.map(o => (
                <div key={o.id} className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 hover:border-brand-orange/30 transition-all group flex flex-col justify-between hover:shadow-xl hover:shadow-orange-100/20">
                  <div className="space-y-4">
                    <div className="flex justify-between items-start gap-3">
                      <h4 className="text-sm font-black text-black group-hover:text-brand-orange transition-colors uppercase tracking-tight leading-snug">{o.nombre}</h4>
                      <span className={`text-[8px] font-black px-2 py-1 rounded-lg border uppercase tracking-widest shrink-0 ${
                        o.estado === 'EJECUCIÓN' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {o.estado}
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-50 group-hover:bg-orange-50/30 transition-colors">
                        <Building2 size={16} className="text-gray-400 group-hover:text-brand-orange mt-0.5" />
                        <div>
                          <p className="text-[11px] font-black text-black line-clamp-1">{o.establecimiento_nombre}</p>
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">CUE: {o.cue || 'S/D'}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 px-1">
                        <Info size={12} className="text-gray-400" />
                        <p className="text-[10px] font-bold text-gray-500 truncate">Empresa: {o.empresa}</p>
                      </div>

                      {o.prioridad && (
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          o.prioridad === 'URGENTE' || o.prioridad === 'ALTA' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                        }`}>
                          <AlertTriangle size={10} /> Prioridad {o.prioridad}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-gray-100 space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-end">
                        <span className="text-[9px] font-black text-black/30 uppercase tracking-widest flex items-center gap-1.5"><TrendingUp size={12} /> Avance Físico</span>
                        <span className="text-[10px] font-black text-black">{o.avance_porcentaje}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-brand-orange transition-all duration-1000" 
                          style={{ width: `${o.avance_porcentaje}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-black/30 uppercase tracking-widest">Inversión</span>
                      <p className="text-base font-black text-black tracking-tighter">{o.monto}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </MinistryLayout>
  )
}

export default App
