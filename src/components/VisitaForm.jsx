import React, { useState } from 'react';
import { saveVisita } from '../services/api';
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

  const [mobiliario, setMobiliario] = useState([]); // Array de items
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
      alert('Por favor, completa Artículo y Cantidad.');
      return;
    }
    setMobiliario([...mobiliario, { ...nuevoItem, id: Date.now() }]);
    setNuevoItem({ articulo: '', cantidad: '', accion: 'REPARAR' }); // Reset parcial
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
        checklist: presetNota ? {} : checklist, // Omitir si viene de Nota
        mobiliario_items: mobiliario 
      };
      
      const response = await saveVisita(payload);
      
      if (response.savedOffline) {
        alert('📩 Guardado en el Navegador (Offline). Podrás sincronizarlo al recuperar conexión.');
      } else {
        alert('✅ Visita registrada con éxito en el Mock.');
      }
      
      onSaveSuccess();
    } catch (error) {
      console.error("Error guardando visita:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container glass">
      <div className="form-header">
        <div className="header-main">
          <h2>{presetNota ? '🛠️ Inspección por Nota / Reclamo' : 'Registrar Nueva Visita'}</h2>
          <div className="offline-toggle">
            <label className="switch">
              <input type="checkbox" checked={isOfflineMode} onChange={toggleOffline} />
              <span className="slider round"></span>
            </label>
            <span className={`offline-status ${isOfflineMode ? 'offline' : 'online'}`}>
              {isOfflineMode ? '⛔ Modo Offline' : '🟢 En Línea'}
            </span>
          </div>
        </div>
        <p className="subtitle">{establecimiento.establecimiento} (CUE: {establecimiento.cue})</p>
      </div>

      <form onSubmit={handleSubmit} className="custom-form">
        {/* Datos Básicos */}
        <div className="form-section">
          <h3>📋 Datos de Inspección</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Fecha:</label>
              <input type="date" name="fecha" value={formData.fecha} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Nº Expediente / Nota (Opcional):</label>
              <input type="text" name="expediente" placeholder="Ej: 0637/24" value={formData.expediente} onChange={handleInputChange} disabled={!!presetNota} />
            </div>
            <div className="form-group">
              <label>Técnico Evaluador:</label>
              <input type="text" name="tecnico" placeholder="Nombre completo" value={formData.tecnico} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Asunto / Motivo:</label>
              <input type="text" name="asunto" value={formData.asunto} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Prioridad:</label>
              <select name="prioridad" value={formData.prioridad} onChange={handleInputChange}>
                <option value="NORMAL">Normal</option>
                <option value="BAJA">Baja</option>
                <option value="ALTA">Alta / Urgente</option>
              </select>
            </div>
          </div>
        </div>

        {/* Checklist */}
        {!presetNota && (
          <div className="form-section">
            <h3>✅ Relevamiento de Infraestructura (Checklist)</h3>
            <div className="checklist-grid">
              {CHECKLIST_FIELDS.map(field => (
                <div key={field.id} className="checklist-item">
                  <label>{field.label}</label>
                  <select 
                    value={checklist[field.id]} 
                    onChange={(e) => handleChecklistChange(field.id, e.target.value)}
                    className={`select-status ${checklist[field.id].toLowerCase()}`}
                  >
                    <option value="TIENE">🟢 Tiene / Bueno</option>
                    <option value="REGULAR">🟡 Regular / Precario</option>
                    <option value="FALTA">🔴 Falta / Crítico</option>
                    <option value="NO APLICA">⚪ No Aplica</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mobiliario Dinámico */}
        <div className="form-section">
          <h3>🪑 Mobiliario Observado</h3>
          
          {/* Fila de Carga */}
          <div className="mobiliario-add-row">
            <div className="form-group flex-2">
              <label>Artículo:</label>
              <input type="text" name="articulo" placeholder="Ej: Mesa doble, Silla escolar" value={nuevoItem.articulo} onChange={handleItemChange} />
            </div>
            <div className="form-group flex-1">
              <label>Cantidad:</label>
              <input type="number" name="cantidad" min="1" placeholder="Ej: 5" value={nuevoItem.cantidad} onChange={handleItemChange} />
            </div>
            <div className="form-group flex-1">
              <label>Acción Requerida:</label>
              <select name="accion" value={nuevoItem.accion} onChange={handleItemChange}>
                <option value="REPARAR">Reparar</option>
                <option value="RETIRAR">Retirar / Dar Baja</option>
                <option value="SOLICITAR">Solicitar Nuevo</option>
              </select>
            </div>
            <button type="button" className="btn-add-item" onClick={agregarItem}>
              ➕ Agregar
            </button>
          </div>

          {/* Listado de Items Cargados */}
          {mobiliario.length > 0 && (
            <div className="mobiliario-list">
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>Artículo</th>
                    <th>Cant.</th>
                    <th>Acción</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {mobiliario.map(item => (
                    <tr key={item.id}>
                      <td>{item.articulo}</td>
                      <td>{item.cantidad}</td>
                      <td>
                        <span className={`badge-accion ${item.accion.toLowerCase()}`}>
                          {item.accion}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="btn-delete" onClick={() => eliminarItem(item.id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Comentarios */}
        <div className="form-group">
          <label>Comentarios / Observaciones Generales:</label>
          <textarea name="comentarios" rows="3" placeholder="Información relevante de la visita..." value={formData.comentarios} onChange={handleInputChange}></textarea>
        </div>

        {/* Acciones */}
        <div className="form-footer">
          <button type="button" className="btn-cancel" onClick={onCancel} disabled={loading}>Cancelar</button>
          <button type="submit" className="btn-save" disabled={loading}>
            {loading ? <div className="spinner-small"></div> : 'Guardar Visita'}
          </button>
        </div>
      </form>
    </div>
  );
}
