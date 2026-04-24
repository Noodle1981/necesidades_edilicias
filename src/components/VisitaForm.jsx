import React, { useState } from 'react';
import { saveVisita } from '../services/api';
import { 
  ArrowLeft, Save, X, Package, ClipboardCheck, MessageSquare, 
  Wifi, WifiOff, Plus, Trash2, AlertCircle, CheckCircle2, 
  HelpCircle, MoreHorizontal, User, Calendar, FileText,
  Hammer, RotateCcw, ShoppingCart
} from 'lucide-react';
import './VisitaForm.css';

const CHECKLIST_FIELDS = [
  { id: 'rampas', label: 'Rampas de Acceso' },
  { id: 'banio_discapacitados', label: 'Baño para Discapacitados' },
  { id: 'timbre', label: 'Timbre / Campana' },
  { id: 'cierre_perimetral', label: 'Cierre Perimetral' },
  { id: 'desmalezamiento', label: 'Desmalezamiento' },
  { id: 'pintura', label: 'Pintura General' },
  { id: 'sum', label: 'Salón de Usos Múltiples (SUM)' },
  { id: 'laboratorio', label: 'Laboratorio' },
  { id: 'cocina', label: 'Cocina / Comedor' }
];

export default function VisitaForm({ establecimiento, presetNota, onSaveSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    tecnico: '',
    asunto: presetNota ? `Inspección: ${presetNota.detalle}` : 'Inspección de Infraestructura',
    expediente: presetNota ? presetNota.expediente : '',
    prioridad: presetNota ? presetNota.prioridad : 'NORMAL',
    comentarios: ''
  });

  const [checklist, setChecklist] = useState(
    CHECKLIST_FIELDS.reduce((acc, field) => {
      acc[field.id] = 'TIENE'; 
      return acc;
    }, {})
  );

  const [mobiliario, setMobiliario] = useState([]); 
  const [nuevoItem, setNuevoItem] = useState({ articulo: '', cantidad: '', accion: 'REPARAR' });

  const [loading, setLoading] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(window.FORCED_OFFLINE || false);

  const toggleOffline = () => {
    const newValue = !isOfflineMode;
    setIsOfflineMode(newValue);
    window.FORCED_OFFLINE = newValue; 
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (e) => {
    const { name, value } = e.target;
    setNuevoItem(prev => ({ ...prev, [name]: value }));
  };

  const agregarItem = () => {
    if (!nuevoItem.articulo || !nuevoItem.cantidad) {
      return;
    }
    setMobiliario([...mobiliario, { ...nuevoItem, id: Date.now() }]);
    setNuevoItem({ articulo: '', cantidad: '', accion: 'REPARAR' }); 
  };

  const eliminarItem = (id) => {
    setMobiliario(mobiliario.filter(i => i.id !== id));
  };

  const handleChecklistChange = (fieldId, value) => {
    setChecklist(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        cue_establecimiento: establecimiento.cue,
        checklist: presetNota ? {} : checklist,
        mobiliario_items: mobiliario 
      };
      
      const response = await saveVisita(payload);
      
      if (response.savedOffline) {
        // En una app real usaríamos un Toast premium, aquí un alert simplificado pero descriptivo
        alert('📦 Registro guardado localmente (Modo Offline). Se sincronizará automáticamente al detectar conexión.');
      }
      
      onSaveSuccess();
    } catch (error) {
      console.error("Error guardando visita:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Form Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-start gap-4">
          <button 
            onClick={onCancel}
            className="p-3 rounded-2xl bg-gray-50 text-gray-400 hover:bg-black hover:text-white transition-all group"
          >
            <X size={20} className="group-hover:rotate-90 transition-transform" />
          </button>
          <div>
            <h2 className="text-xl font-black text-black tracking-tight leading-tight">
              {presetNota ? 'Evaluación Técnica por Nota' : 'Nueva Visita de Inspección'}
            </h2>
            <p className="text-[10px] font-black text-brand-orange uppercase tracking-widest mt-1">
              {establecimiento.establecimiento} • CUE: {establecimiento.cue}
            </p>
          </div>
        </div>

        <button 
          onClick={toggleOffline}
          className={`flex items-center gap-3 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
            isOfflineMode 
              ? 'bg-amber-50 text-amber-700 border-amber-200' 
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {isOfflineMode ? <WifiOff size={16} /> : <Wifi size={16} />}
          <span>{isOfflineMode ? 'Modo Offline Forzado' : 'Conexión Estable'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Data Section */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Basic Info Card */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-8">
              <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center">
                  <ClipboardCheck size={16} />
                </div>
                Identificación de la Visita
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest flex items-center gap-1">
                    <Calendar size={12} /> Fecha de Inspección
                  </label>
                  <input 
                    type="date" name="fecha" value={formData.fecha} onChange={handleInputChange} required 
                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-brand-orange focus:border-brand-orange"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest flex items-center gap-1">
                    <FileText size={12} /> Nº Expediente / Nota
                  </label>
                  <input 
                    type="text" name="expediente" placeholder="Ej: 0637/24" value={formData.expediente} onChange={handleInputChange} disabled={!!presetNota}
                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-brand-orange focus:border-brand-orange disabled:opacity-50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest flex items-center gap-1">
                    <User size={12} /> Técnico Evaluador
                  </label>
                  <input 
                    type="text" name="tecnico" placeholder="Nombre completo" value={formData.tecnico} onChange={handleInputChange} required 
                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-brand-orange focus:border-brand-orange"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest flex items-center gap-1">
                    <AlertCircle size={12} /> Prioridad de Respuesta
                  </label>
                  <select 
                    name="prioridad" value={formData.prioridad} onChange={handleInputChange}
                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-brand-orange focus:border-brand-orange"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="BAJA">Baja</option>
                    <option value="ALTA">Alta / Urgente</option>
                  </select>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest flex items-center gap-1">
                    Asunto / Motivo de la Visita
                  </label>
                  <input 
                    type="text" name="asunto" value={formData.asunto} onChange={handleInputChange} required 
                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-brand-orange focus:border-brand-orange"
                  />
                </div>
              </div>
            </div>

            {/* Mobiliario Section */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
              <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Package size={16} />
                </div>
                Relevamiento de Mobiliario
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Artículo</label>
                  <input 
                    type="text" name="articulo" placeholder="Ej: Mesa doble" value={nuevoItem.articulo} onChange={handleItemChange} 
                    className="w-full bg-white border-gray-100 rounded-xl px-4 py-2 text-xs font-bold focus:ring-brand-orange"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Cantidad</label>
                  <input 
                    type="number" name="cantidad" min="1" placeholder="5" value={nuevoItem.cantidad} onChange={handleItemChange} 
                    className="w-full bg-white border-gray-100 rounded-xl px-4 py-2 text-xs font-bold focus:ring-brand-orange"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-black/30 uppercase tracking-widest">Acción</label>
                  <select 
                    name="accion" value={nuevoItem.accion} onChange={handleItemChange}
                    className="w-full bg-white border-gray-100 rounded-xl px-4 py-2 text-xs font-bold focus:ring-brand-orange"
                  >
                    <option value="REPARAR">Reparar</option>
                    <option value="RETIRAR">Retirar / Baja</option>
                    <option value="SOLICITAR">Solicitar</option>
                  </select>
                </div>
                <button 
                  type="button" onClick={agregarItem}
                  className="md:col-span-4 mt-2 w-full py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  <Plus size={14} /> Cargar Item al Listado
                </button>
              </div>

              {mobiliario.length > 0 && (
                <div className="space-y-3 mt-4">
                  {mobiliario.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-2xl group hover:border-indigo-100 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600">
                          <Package size={16} />
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-black">{item.articulo}</p>
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">Cantidad: {item.cantidad}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-[8px] font-black px-2 py-1 rounded-lg border uppercase tracking-widest ${
                          item.accion === 'REPARAR' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                          item.accion === 'SOLICITAR' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          'bg-red-50 text-red-600 border-red-100'
                        }`}>
                          {item.accion}
                        </span>
                        <button 
                          type="button" onClick={() => eliminarItem(item.id)}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Infrastructure Checklist Sidebar */}
          <div className="space-y-6">
            {!presetNota && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <ClipboardCheck size={16} />
                  </div>
                  Checklist Edilicio
                </h3>
                
                <div className="space-y-4">
                  {CHECKLIST_FIELDS.map(field => (
                    <div key={field.id} className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-600 px-1">{field.label}</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'TIENE', icon: <CheckCircle2 size={12} />, label: 'Bueno', color: 'peer-checked:bg-emerald-500 peer-checked:text-white bg-emerald-50 text-emerald-600 border-emerald-100' },
                          { id: 'REGULAR', icon: <Hammer size={12} />, label: 'Regular', color: 'peer-checked:bg-amber-500 peer-checked:text-white bg-amber-50 text-amber-600 border-amber-100' },
                          { id: 'FALTA', icon: <AlertCircle size={12} />, label: 'Crítico', color: 'peer-checked:bg-red-500 peer-checked:text-white bg-red-50 text-red-600 border-red-100' },
                          { id: 'NO APLICA', icon: <MoreHorizontal size={12} />, label: 'N/A', color: 'peer-checked:bg-gray-500 peer-checked:text-white bg-gray-50 text-gray-600 border-gray-100' }
                        ].map(opt => (
                          <div key={opt.id} className="relative">
                            <input 
                              type="radio" 
                              id={`${field.id}-${opt.id}`}
                              name={field.id}
                              value={opt.id}
                              checked={checklist[field.id] === opt.id}
                              onChange={() => handleChecklistChange(field.id, opt.id)}
                              className="peer hidden"
                            />
                            <label 
                              htmlFor={`${field.id}-${opt.id}`}
                              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest border transition-all cursor-pointer ${opt.color}`}
                            >
                              {opt.icon} {opt.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Observations Card */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-4">
              <h3 className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <MessageSquare size={16} />
                </div>
                Observaciones
              </h3>
              <textarea 
                name="comentarios" rows="5" placeholder="Detalle cualquier información técnica relevante..." 
                value={formData.comentarios} onChange={handleInputChange}
                className="w-full bg-gray-50 border-gray-100 rounded-2xl p-4 text-xs font-bold focus:ring-brand-orange focus:border-brand-orange"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Form Actions Footer */}
        <div className="flex items-center justify-end gap-4 bg-black p-6 rounded-3xl shadow-xl">
          <button 
            type="button" onClick={onCancel} disabled={loading}
            className="px-6 py-4 rounded-2xl text-[10px] font-black text-white/60 uppercase tracking-widest hover:text-white transition-colors"
          >
            Descartar Cambios
          </button>
          <button 
            type="submit" disabled={loading}
            className="flex items-center gap-3 px-8 py-4 bg-brand-orange text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-orange-900/20 disabled:opacity-50"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Save size={18} />}
            <span>Finalizar y Guardar</span>
          </button>
        </div>
      </form>
    </div>
  );
}
