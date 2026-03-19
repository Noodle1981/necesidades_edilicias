import React, { useEffect, useState } from 'react';
import { getEstablecimientos, getVisitasGlobal, getNotasGlobal, getObras } from '../services/api';
import { AlertTriangle, HardHat, FileText, MapPin, GraduationCap, AlertCircle } from 'lucide-react';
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
            alerts.push({ type: 'warning', text: 'Falta Visita', icon: <AlertTriangle size={13} /> });
          }
          if (nEst.some(n => n.estado === 'PENDIENTE' || n.estado === 'EN_PROGRESO')) {
            const count = nEst.filter(n => n.estado === 'PENDIENTE' || n.estado === 'EN_PROGRESO').length;
            alerts.push({ type: 'danger', text: `${count} Notas`, icon: <FileText size={13} /> });
          }
          if (oEst.some(o => o.estado === 'EJECUCIÓN')) {
            alerts.push({ type: 'success', text: 'Obra Activa', icon: <HardHat size={13} /> });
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
        <div className="header-actions" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Buscar por Nombre o CUE..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            style={{ width: '220px', padding: '0.6rem 0.75rem' }}
          />

          <div style={{ position: 'relative' }}>
            <MapPin size={15} style={{ position: 'absolute', left: '10px', top: '12px', color: '#ff8200', pointerEvents: 'none' }} />
            <select value={filterDepto} onChange={(e) => setFilterDepto(e.target.value)} className="search-input" style={{ width: '185px', cursor: 'pointer', padding: '0.6rem 0.5rem 0.6rem 2.2rem' }}>
              <option value="todos">Todos los Deptos</option>
              {departamentos.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <GraduationCap size={16} style={{ position: 'absolute', left: '10px', top: '12px', color: '#ff8200', pointerEvents: 'none' }} />
            <select value={filterNivel} onChange={(e) => setFilterNivel(e.target.value)} className="search-input" style={{ width: '185px', cursor: 'pointer', padding: '0.6rem 0.5rem 0.6rem 2.2rem' }}>
              <option value="todos">Todos los Niveles</option>
              {niveles.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <AlertCircle size={15} style={{ position: 'absolute', left: '10px', top: '12px', color: '#ff8200', pointerEvents: 'none' }} />
            <select value={filterAlerta} onChange={(e) => setFilterAlerta(e.target.value)} className="search-input" style={{ width: '175px', cursor: 'pointer', padding: '0.6rem 0.5rem 0.6rem 2.2rem' }}>
              <option value="todos">Todas Alertas</option>
              <option value="sin_visita">Falta Visita Anual</option>
              <option value="notas">Notas Pendientes</option>
              <option value="obras">Obras Activas</option>
            </select>
          </div>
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
                      <span key={idx} className={`status-badge ${a.type === 'warning' ? 'regular' : a.type === 'danger' ? 'danger' : 'entregado'}`} style={{ fontSize: '0.62rem', padding: '0.25rem 0.5rem', whiteSpace: 'nowrap', textTransform: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        {a.icon}
                        <span>{a.text}</span>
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
