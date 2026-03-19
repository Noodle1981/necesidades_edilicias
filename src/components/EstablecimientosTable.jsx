import React, { useEffect, useState } from 'react';
import { getEstablecimientos, getVisitasGlobal, getNotasGlobal, getObras } from '../services/api';
import './EstablecimientosTable.css';

export default function EstablecimientosTable({ onViewDetails }) {
  const [establecimientos, setEstablecimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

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
          if (!hasVisitThisYear) alerts.push({ type: 'warning', text: '⚠️ Falta Visita Anual' });
          if (nEst.some(n => n.estado === 'PENDIENTE' || n.estado === 'EN_PROGRESO')) {
            const count = nEst.filter(n => n.estado === 'PENDIENTE' || n.estado === 'EN_PROGRESO').length;
            alerts.push({ type: 'danger', text: `🚨 ${count} Nota/s` });
          }
          if (oEst.some(o => o.estado === 'EJECUCIÓN')) {
            alerts.push({ type: 'success', text: '🚧 Obra Activa' });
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

  const filteredItems = establecimientos.filter(est => 
    est.establecimiento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    est.cue.includes(searchTerm) ||
    est.departamento.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Cargando establecimientos...</p>
      </div>
    );
  }

  return (
    <div className="table-container glass">
      <div className="table-header">
        <div className="header-info">
          <h2>Establecimientos</h2>
          <p className="subtitle">Listado general de escuelas y colegios relevados.</p>
        </div>
        <div className="header-actions">
          <input 
            type="text" 
            placeholder="Buscar por nombre, CUE o dpto..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="custom-table">
          <thead>
            <tr>
              <th>CUE / CUI</th>
              <th>Establecimiento</th>
              <th>Ubicación</th>
              <th>Nivel / Turno</th>
              <th>Alertas / Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((est) => (
              <tr key={est.id} className="table-row">
                <td className="column-ids">
                  <span className="badge badge-cue">{est.cue}</span>
                  <span className="badge badge-cui">{est.cui || 'S/D'}</span>
                </td>
                <td className="column-name">
                  <div className="name-wrapper">
                    <span className="main-name">{est.establecimiento}</span>
                    <span className="sub-name">{est.nivel}</span>
                  </div>
                </td>
                <td>
                  <div className="location-wrapper">
                    <span>{est.departamento}</span>
                    <small>{est.direccion}</small>
                  </div>
                </td>
                <td>
                  <span className="shift-badge">{est.turno?.split(',')[0]}</span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                    {est.alerts && est.alerts.map((a, idx) => (
                      <span key={idx} className={`status-badge ${a.type === 'warning' ? 'regular' : a.type === 'danger' ? 'danger' : 'entregado'}`} style={{ fontSize: '0.62rem', padding: '0.25rem 0.5rem', whiteSpace: 'nowrap', textTransform: 'none' }}>
                        {a.text}
                      </span>
                    ))}
                    {est.alerts && est.alerts.length === 0 && <span style={{ color: '#a0aec0', fontSize: '0.7rem' }}>Sin Alertas</span>}
                  </div>
                </td>
                <td>
                  <button 
                    className="btn-action" 
                    onClick={() => onViewDetails(est)}
                  >
                    Ver Ficha
                  </button>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-row">No se encontraron establecimientos.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
