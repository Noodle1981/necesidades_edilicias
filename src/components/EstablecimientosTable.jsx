import React, { useEffect, useState } from 'react';
import { getEstablecimientos, getVisitasGlobal, getNotasGlobal, getObras } from '../services/api';
import { AlertTriangle, HardHat, FileText, MapPin, GraduationCap, AlertCircle, Search, Filter, FileSpreadsheet, Plus, Eye } from 'lucide-react';
import './EstablecimientosTable.css';

export default function EstablecimientosTable({ onViewDetails }) {
  const [establecimientos, setEstablecimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepto, setFilterDepto] = useState('todos');
  const [filterNivel, setFilterNivel] = useState('todos');
  const [filterAlerta, setFilterAlerta] = useState('todos');

  // Opciones únicas dinámicas para selectores
  const departamentos = [...new Set(establecimientos.map(e => e.departamento))].filter(Boolean).sort();
  const niveles = [...new Set(establecimientos.map(e => e.nivel))].filter(Boolean).sort();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [estData, vData, nData, oData] = await Promise.all([
          getEstablecimientos(),
          getVisitasGlobal(),
          getNotasGlobal(),
          getObras()
        ]);

        const currentYear = new Date().getFullYear().toString();

        const mapped = estData.map(est => {
          const vEst = vData.filter(v => v.cue_establecimiento === est.cue);
          const nEst = nData.filter(n => n.cue_establecimiento === est.cue);
          const oEst = oData.filter(o => o.cue_establecimiento === est.cue);

          const hasVisitThisYear = vEst.some(v => v.fecha && v.fecha.startsWith(currentYear));

          const alerts = [];
          if (!hasVisitThisYear) {
            alerts.push({ type: 'warning', text: 'Falta Visita', icon: <AlertTriangle size={11} /> });
          }
          if (nEst.some(n => n.estado === 'PENDIENTE' || n.estado === 'EN_PROGRESO')) {
            const count = nEst.filter(n => n.estado === 'PENDIENTE' || n.estado === 'EN_PROGRESO').length;
            alerts.push({ type: 'danger', text: `${count} Notas`, icon: <FileText size={11} /> });
          }
          if (oEst.some(o => o.estado === 'EJECUCIÓN')) {
            alerts.push({ type: 'success', text: 'Obra Activa', icon: <HardHat size={11} /> });
          }

          return { ...est, alerts };
        });

        setEstablecimientos(mapped);
      } catch (error) {
        console.error("Error cargando establecimientos:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredItems = establecimientos.filter(est => {
    const matchesSearch = est.establecimiento.toLowerCase().includes(searchTerm.toLowerCase()) || est.cue.includes(searchTerm);
    const matchesDepto = filterDepto === 'todos' || est.departamento === filterDepto;
    const matchesNivel = filterNivel === 'todos' || est.nivel === filterNivel;

    let matchesAlerta = true;
    if (filterAlerta !== 'todos') {
      if (filterAlerta === 'sin_visita') {
        matchesAlerta = est.alerts.some(a => a.type === 'warning');
      } else if (filterAlerta === 'notas') {
        matchesAlerta = est.alerts.some(a => a.type === 'danger');
      } else if (filterAlerta === 'obras') {
        matchesAlerta = est.alerts.some(a => a.type === 'success' || a.text === 'Obra Activa');
      }
    }

    return matchesSearch && matchesDepto && matchesNivel && matchesAlerta;
  });

  const resetFilters = () => {
    setSearchTerm('');
    setFilterDepto('todos');
    setFilterNivel('todos');
    setFilterAlerta('todos');
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Cargando establecimientos...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 pt-2 w-full max-w-full overflow-hidden">
      
      {/* Actions & Filters Sidebar - Sticky */}
      <div className="lg:col-span-1 space-y-4 sticky top-6 self-start">
        {/* Primary Actions Area */}
        <div className="flex flex-col gap-2 mb-6">
          <button className="flex items-center justify-center gap-3 w-full py-4 bg-brand-orange text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-orange-200">
            <Plus size={18} />
            <span>Nueva Relevamiento</span>
          </button>
          <button className="flex items-center justify-center gap-3 w-full py-3 bg-green-50 text-green-700 border border-green-100 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-green-600 hover:text-white transition-all shadow-sm">
            <FileSpreadsheet size={16} />
            <span>Exportar Datos</span>
          </button>
        </div>

        <div className="bg-white p-0 rounded-2xl shadow-sm border border-orange-100 overflow-hidden space-y-6">
          <div className="flex justify-between items-center bg-orange-50/50 px-5 py-3 border-b border-orange-100">
            <div className="flex items-center gap-3">
              <h3 className="text-[10px] font-black text-brand-orange uppercase tracking-widest flex items-center gap-2">
                <Filter size={14} />
                Filtros
              </h3>
              <span className="bg-gray-100 text-black text-xs font-black px-2.5 py-1 rounded-lg border border-gray-200 shadow-sm">
                {filteredItems.length}
              </span>
            </div>
            <button onClick={resetFilters} className="text-[10px] font-black text-brand-orange hover:underline uppercase tracking-widest">Limpiar</button>
          </div>

          <div className="px-5 pb-6 space-y-6">
            {/* Search Input */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Búsqueda</label>
              <div className="relative">
                <input 
                  type="text"
                  placeholder="Nombre o CUE..."
                  className="w-full pl-9 pr-4 py-2.5 border-gray-200 rounded-xl focus:border-brand-orange focus:ring-brand-orange transition-all text-xs font-bold bg-gray-50/50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search size={14} className="absolute left-3 top-3 text-gray-400" />
              </div>
            </div>

            {/* Departamento Filter */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Departamento</label>
              <select 
                value={filterDepto} 
                onChange={(e) => setFilterDepto(e.target.value)}
                className="w-full border-gray-200 rounded-xl focus:border-brand-orange focus:ring-brand-orange text-xs font-bold bg-gray-50/50 py-2.5"
              >
                <option value="todos">Todos los Deptos</option>
                {departamentos.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Nivel Filter */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Nivel Educativo</label>
              <select 
                value={filterNivel} 
                onChange={(e) => setFilterNivel(e.target.value)}
                className="w-full border-gray-200 rounded-xl focus:border-brand-orange focus:ring-brand-orange text-xs font-bold bg-gray-50/50 py-2.5"
              >
                <option value="todos">Todos los Niveles</option>
                {niveles.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            {/* Alertas Filter */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Alertas de Gestión</label>
              <select 
                value={filterAlerta} 
                onChange={(e) => setFilterAlerta(e.target.value)}
                className="w-full border-gray-200 rounded-xl focus:border-brand-orange focus:ring-brand-orange text-xs font-bold bg-gray-50/50 py-2.5"
              >
                <option value="todos">Todas las Alertas</option>
                <option value="sin_visita">Falta Visita Anual</option>
                <option value="notas">Notas Pendientes</option>
                <option value="obras">Obras Activas</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="lg:col-span-3 space-y-6 overflow-hidden">
        <div className="bg-white overflow-hidden shadow-sm sm:rounded-2xl border border-gray-100 border-l-4 border-l-brand-orange">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-orange text-[10px] uppercase font-black text-white border-b border-orange-600">
                  <th className="px-6 py-4">Establecimiento / CUE</th>
                  <th className="px-6 py-4">Ubicación / Datos</th>
                  <th className="px-6 py-4">Estado / Alertas</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredItems.map((est) => (
                  <tr key={est.id} className="hover:bg-orange-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-black group-hover:text-brand-orange leading-tight transition-colors">{est.establecimiento}</span>
                        <div className="flex gap-2 mt-1.5">
                          <span className="text-[9px] font-black text-black/40 uppercase tracking-wider">CUE: {est.cue}</span>
                          <span className="text-[9px] font-black text-brand-orange uppercase bg-orange-50 px-1.5 rounded-md border border-orange-100/50">CUI: {est.cui || 'S/D'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-black/70 uppercase tracking-tighter">{est.nivel}</span>
                        <div className="flex items-center gap-1 mt-1 text-black/40">
                          <MapPin size={8} />
                          <span className="text-[9px] font-black uppercase truncate max-w-[200px]">{est.departamento} • {est.direccion}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1.5 flex-wrap">
                        {est.alerts && est.alerts.map((a, idx) => (
                          <span key={idx} className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest border transition-all ${
                            a.type === 'warning' 
                              ? 'bg-amber-50 text-amber-600 border-amber-200' 
                              : a.type === 'danger' 
                                ? 'bg-red-50 text-red-600 border-red-200'
                                : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          }`}>
                            <span className="mr-1 opacity-80">{a.icon}</span>
                            {a.text}
                          </span>
                        ))}
                        {est.alerts && est.alerts.length === 0 && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest border bg-gray-50 text-gray-400 border-gray-200">
                            Normal
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => onViewDetails(est, true)}
                          className="px-4 py-2 rounded-xl bg-brand-orange text-white hover:brightness-110 transition-all shadow-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2"
                          title="Registrar Visita"
                        >
                          <Plus size={14} /> Registrar
                        </button>
                        <button 
                          onClick={() => onViewDetails(est)}
                          className="p-2.5 rounded-xl bg-orange-50 text-brand-orange hover:bg-brand-orange hover:text-white transition-all shadow-sm border border-orange-100 hover:border-brand-orange group/btn"
                          title="Ver Ficha Detallada"
                        >
                          <Eye size={14} className="group-hover/btn:scale-110 transition-transform" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <AlertCircle size={40} className="text-gray-200" />
                        <p className="text-gray-400 font-bold text-sm">No se encontraron establecimientos con estos filtros.</p>
                        <button onClick={resetFilters} className="text-brand-orange text-xs font-black uppercase tracking-widest hover:underline">Ver todos</button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
