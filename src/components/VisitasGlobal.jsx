import React, { useEffect, useState } from 'react';
import { getVisitasGlobal } from '../services/api';
import { ClipboardList, Printer, FileText, HardHat, Box, CheckSquare } from 'lucide-react';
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
    <div className="detail-container glass" style={{ width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="section-header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #edf2f7', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {onBack && <button className="btn-back" onClick={onBack} style={{ margin: 0 }}>← Volver</button>}
          <h2 style={{ margin: 0, color: '#2d3748', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={22} color="#ff8200" /> Historial Cronológico de Actividad
          </h2>
        </div>
        <button className="btn-small btn-inspect" onClick={() => window.print()} style={{ background: '#3182ce', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Printer size={16} /> Imprimir Reporte
        </button>
      </div>

      <div className="filters-row" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
        <button className={`btn-small ${tipoFiltro === 'TODOS' ? 'btn-inspect' : 'btn-disabled'}`} style={{ flexShrink: 0 }} onClick={() => setTipoFiltro('TODOS')}>Todos</button>
        <button className={`btn-small ${tipoFiltro === 'NOTA' ? 'btn-inspect' : 'btn-disabled'}`} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => setTipoFiltro('NOTA')}>
          <FileText size={14} /> Notas
        </button>
        <button className={`btn-small ${tipoFiltro === 'OBRA' ? 'btn-inspect' : 'btn-disabled'}`} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => setTipoFiltro('OBRA')}>
          <HardHat size={14} /> Obras
        </button>
        <button className={`btn-small ${tipoFiltro === 'PATRIMONIO' ? 'btn-inspect' : 'btn-disabled'}`} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => setTipoFiltro('PATRIMONIO')}>
          <Box size={14} /> Patrimonio
        </button>
        <button className={`btn-small ${tipoFiltro === 'AUDITORIA' ? 'btn-inspect' : 'btn-disabled'}`} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => setTipoFiltro('AUDITORIA')}>
          <CheckSquare size={14} /> Auditorías
        </button>
      </div>

      {loading ? <p>Cargando actividad...</p> : filteredVisitas.length === 0 ? <p className="empty-msg">No hay registros para este filtro.</p> : (
        <ul className="timeline" style={{ padding: '0 1rem' }}>
          {filteredVisitas
            .sort((a,b) => new Date(b.fecha) - new Date(a.fecha))
            .map((v) => (
            <li key={v.id} className="timeline-item">
              <div className="timeline-point" style={{ background: v.tipo === 'OBRA' ? '#38a169' : v.tipo === 'PATRIMONIO' ? '#5a67d8' : '#e53e3e' }}></div>
              <div className="timeline-content card-bg" style={{ boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #edf2f7' }}>
                <div className="timeline-header">
                  <h4 style={{ margin: 0 }}>{v.asunto}</h4>
                  <span className="timeline-date">{v.fecha} - Técnico: {v.tecnico}</span>
                  {v.tipo === 'OBRA' ? (
                    <span className="badge-tipo-visita" style={{ background: '#e6fffa', color: '#047857', border: '1px solid #b2f5ea', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><HardHat size={13} /> Obra</span>
                  ) : v.tipo === 'PATRIMONIO' ? (
                    <span className="badge-tipo-visita" style={{ background: '#eef2ff', color: '#3730a3', border: '1px solid #e0e7ff', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Box size={13} /> Patrimonio</span>
                  ) : v.expediente ? (
                    <span className="badge-tipo-visita ticket" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><FileText size={13} /> Atiende Nota</span>
                  ) : (
                    <span className="badge-tipo-visita audit" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><CheckSquare size={13} /> Auditoría General</span>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: '#718096', margin: '0.25rem 0' }}>🏫 Escuela: <b>{v.establecimiento_nombre || 'S/D'}</b></p>
                {v.expediente && <span className="timeline-exp">Exp / Nota: {v.expediente}</span>}
                <p className="timeline-comentarios" style={{ marginTop: '0.5rem' }}>{v.comentarios}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
