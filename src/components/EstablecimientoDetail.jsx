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
  CheckCircle, Play, Package, Box, CheckSquare, X, RotateCcw, Lock 
} from 'lucide-react';
import VisitaForm from './VisitaForm';
import './EstablecimientoDetail.css';
import fachadaImg from '../assets/escuela_fachada.png';
import planoImg from '../assets/plano_arquitectura.png';

export default function EstablecimientoDetail({ establecimiento, onBack, onViewVisitasGlobal }) {
  const [activeTab, setActiveTab] = useState('resumen');
  const [showForm, setShowForm] = useState(false);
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
        <p>Cargando información del edificio...</p>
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
    <div className="detail-container glass">
      {/* Header */}
      <div className="detail-header">
        <button className="btn-back" onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><ArrowLeft size={16} /> Volver</button>
        <div className="header-title">
          <h1>{establecimiento.establecimiento}</h1>
          <div className="badges-list">
            <span className="badge badge-cue">CUE: {establecimiento.cue}</span>
            <span className="badge badge-cui">CUI (Edificio): {establecimiento.cui || 'S/D'}</span>
          </div>
        </div>
        <button className={`btn-action btn-add-visita ${!hasVisitsThisYear ? 'pulse-alert' : ''}`} onClick={() => setShowForm(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {!hasVisitsThisYear ? <AlertTriangle size={15} /> : <Plus size={16} />}
          <span>{!hasVisitsThisYear ? 'Evaluar Edificio' : 'Registrar Visita'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="detail-tabs">
        <button className={activeTab === 'resumen' ? 'active' : ''} onClick={() => setActiveTab('resumen')}>Resumen</button>
        <button className={activeTab === 'visitas' ? 'active' : ''} onClick={() => setActiveTab('visitas')}>Mantenimiento ({visitas.length})</button>
        <button className={activeTab === 'modulos' ? 'active' : ''} onClick={() => setActiveTab('modulos')}>Módulos ({solicitudes.length})</button>
        <button className={activeTab === 'obras' ? 'active' : ''} onClick={() => setActiveTab('obras')}>Obras ({obras.length})</button>
        <button className={activeTab === 'fotos' ? 'active' : ''} onClick={() => setActiveTab('fotos')}>Planos/Fotos</button>
        <button className={activeTab === 'patrimonio' ? 'active' : ''} onClick={() => setActiveTab('patrimonio')}>Patrimonio ({inventario.length})</button>
      </div>

      {/* Content */}
      <div className="detail-content">
        {activeTab === 'resumen' && (
          <div className="tab-pane">
            <div className="info-grid">
              {/* Bloque Institución (CUE) */}
              <div className="info-card">
                <h3>Datos de la Institución (CUE)</h3>
                <div className="info-item"><label>Nivel:</label> <span>{establecimiento.nivel}</span></div>
                <div className="info-item"><label>Turnos:</label> <span>{establecimiento.turno}</span></div>
                <div className="info-item"><label>Matrícula 2024:</label> <span>{establecimiento.matricula_2024 || 'S/D'}</span></div>
                <div className="info-item"><label>Aulas:</label> <span>{establecimiento.aulas || 'S/D'}</span></div>
                <div className="info-item"><label>Directores:</label> <pre>{establecimiento.directores || 'S/D'}</pre></div>
              </div>

              {/* Bloque Infraestructura (CUI) */}
              <div className="info-card">
                <h3>Infraestructura Compartida (CUI)</h3>
                <div className="info-item"><label>Dirección:</label> <span>{edificio?.direccion}</span></div>
                <div className="info-item"><label>Nomenclatura:</label> <span className="catastral-code">{edificio?.nomenclatura || 'S/D'}</span></div>
                <div className="info-item"><label>Gas:</label> <span>{edificio?.gas || 'S/D'}</span></div>
                <div className="info-item"><label>Agua:</label> <span>{edificio?.agua || 'S/D'}</span></div>

                {edificio?.superficie_terreno > 0 && (
                  <div className="surface-stats">
                    <label>Capacidad del Terreno</label>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-fill occupied" 
                        style={{ width: `${(edificio.superficie_edificada / edificio.superficie_terreno) * 100}%` }}
                      ></div>
                    </div>
                    <div className="surface-legends">
                      <span className="legend-item occupied">
                        <span className="dot"></span> Edificado: {edificio.superficie_edificada} m²
                      </span>
                      <span className="legend-item free">
                        <span className="dot"></span> Libre: {edificio.superficie_libre} m²
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bloque Ubicación GPS (CUI) */}
              <div className="info-card">
                <h3>Ubicación GPS (Edificio)</h3>
                {edificio?.latitud && edificio?.longitud ? (
                  <div className="map-container">
                    <iframe 
                      title="Mapa Ubicación"
                      width="100%" height="150" frameBorder="0" scrolling="no" marginHeight="0" marginWidth="0" 
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(edificio.longitud)-0.01},${Number(edificio.latitud)-0.01},${Number(edificio.longitud)+0.01},${Number(edificio.latitud)+0.01}&layer=mapnik&marker=${edificio.latitud},${edificio.longitud}`}
                    ></iframe>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${edificio.latitud},${edificio.longitud}`} target="_blank" rel="noopener noreferrer" className="btn-map" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}>
                      <MapPin size={15} /> Ver en Google Maps
                    </a>
                    <button type="button" className="btn-map btn-view-visitas" style={{ width: '100%', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }} onClick={() => onViewVisitasGlobal(establecimiento.cue)}>
                      <ClipboardList size={15} /> Ver Historial de Visitas ({visitas.length})
                    </button>
                  </div>
                ) : <p className="empty-msg">Coordenadas no disponibles.</p>}
              </div>
            </div>

            {otrasEscuelas.length > 0 && (
              <div className="panel-sub-section shared-buildings">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><School size={18} color="#d97706" /> Instituciones que comparten este Edificio (CUI)</h3>
                <div className="shared-list">
                  {otrasEscuelas.map(e => (
                    <div key={e.cue} className="shared-item">
                      <span className="shared-name">{e.establecimiento}</span>
                      <span className="badge badge-cue">CUE: {e.cue}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {notas.length > 0 && (
              <div className="panel-sub-section">
                <div className="section-header-flex">
                  <h3>Notas / Expedientes Administrativos ({notas.length})</h3>
                  
                  {/* Barra de Filtros */}
                  <div className="note-filters">
                    <button className={`filter-btn ${filterStatus === 'TODOS' ? 'active' : ''}`} onClick={() => { setFilterStatus('TODOS'); setCurrentPage(1); }}>Todos</button>
                    <button className={`filter-btn f-pendiente ${filterStatus === 'PENDIENTE' ? 'active' : ''}`} onClick={() => { setFilterStatus('PENDIENTE'); setCurrentPage(1); }}>Pendientes</button>
                    <button className={`filter-btn f-progreso ${filterStatus === 'EN_PROGRESO' ? 'active' : ''}`} onClick={() => { setFilterStatus('EN_PROGRESO'); setCurrentPage(1); }}>En Progreso</button>
                    <button className={`filter-btn f-finalizada ${filterStatus === 'FINALIZADA' ? 'active' : ''}`} onClick={() => { setFilterStatus('FINALIZADA'); setCurrentPage(1); }}>Finalizadas</button>
                  </div>
                </div>

                {/* Lógica de Filtro + Paginación */}
                {(() => {
                  const filteredNotas = notas.filter(n => filterStatus === 'TODOS' || (n.estado || 'PENDIENTE') === filterStatus);
                  const itemsPerPage = 10;
                  const totalPages = Math.ceil(filteredNotas.length / itemsPerPage);
                  const paginatedNotas = filteredNotas.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

                  if (filteredNotas.length === 0) {
                    return <p className="empty-msg">No hay notas con el estado "{filterStatus}".</p>;
                  }

                  return (
                    <>
                      <ul className="notes-list">
                        {paginatedNotas.map(n => {
                          const isExpanded = expandedNotaId === n.id;
                          
                          // Cálculo refinado de días
                          const calcularDias = (inicioStr, cierreStr, estado) => {
                            const inicio = new Date(inicioStr);
                            const fin = estado === 'FINALIZADA' && cierreStr ? new Date(cierreStr) : new Date();
                            const diff = fin - inicio;
                            const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
                            return Math.max(0, dias); 
                          };

                          const dias = calcularDias(n.fecha_inicio, n.fecha_cierre, n.estado);

                          const getDelayClass = (d) => {
                            if (n.estado === 'FINALIZADA') return 'delay-done'; // Gris/Verde neutro
                            if (d <= 5) return 'delay-fast';
                            if (d <= 15) return 'delay-medium';
                            return 'delay-slow';
                          };

                          return (
                            <li key={n.id} className={`note-item note-status-${n.estado ? n.estado.toLowerCase() : 'pendiente'} ${isExpanded ? 'expanded' : ''}`}>
                              {/* Cabecera del Acordeón */}
                              <div className="note-header" onClick={() => setExpandedNotaId(isExpanded ? null : n.id)}>
                                <div className="note-id">
                                  <span className="note-exp">{n.expediente}</span>
                                  <span className={`badge-note-status ${n.estado ? n.estado.toLowerCase() : 'pendiente'}`}>
                                    {n.estado || 'PENDIENTE'}
                                  </span>
                                </div>
                                <div className="note-detail-box">
                                  <span className="note-detail">{n.detalle}</span>
                                  <span className={`note-days ${getDelayClass(dias)}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Clock size={12} /> {n.estado === 'FINALIZADA' ? `Resuelto en ${dias} días` : `${dias} días transcurridos`}
                                  </span>
                                </div>
                                <div className="note-toggle-icon">
                                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                </div>
                              </div>
                              
                              {/* Contenido Expandido */}
                              {isExpanded && (
                                <div className="note-expanded-content">
                                  <div className="expanded-info-grid">
                                    <div className="expanded-info-item">
                                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><FileText size={14} /> Descripción del Requerimiento:</label>
                                      <p>{n.descripcion || 'Se solicita inspección técnica de urgencia para evaluar la gravedad del daño informado por la dirección.'}</p>
                                    </div>
                                    <div className="expanded-info-item">
                                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={14} /> Historial de Movimientos:</label>
                                      <ul className="mini-timeline" style={{ paddingLeft: '0.2rem' }}>
                                        <li style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><ChevronRight size={12} color="#ff8200" /> Nota ingresada el {n.fecha_inicio}</li>
                                        {n.estado === 'EN_PROGRESO' && <li style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><ChevronRight size={12} color="#ff8200" /> Derivado a Técnico para Inspección</li>}
                                        {n.estado === 'FINALIZADA' && <li style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><ChevronRight size={12} color="#ff8200" /> Visita completada e Informe cargado el {n.fecha_cierre || 'S/D'}</li>}
                                      </ul>
                                    </div>
                                  </div>

                                  <div className="note-expanded-actions">
                                    <div className="expanded-meta">
                                      <span>Fecha Pedido: <b>{n.fecha_inicio}</b></span>
                                      {n.fecha_cierre && <span>Cierre: <b>{n.fecha_cierre}</b></span>}
                                    </div>
                                    <div className="expanded-buttons">
                                      {n.estado === 'FINALIZADA' ? (
                                        <button className="btn-small btn-disabled" disabled style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><CheckCircle size={14} /> Inspección Finalizada</button>
                                      ) : n.estado === 'EN_PROGRESO' ? (
                                        <button className="btn-small btn-inspect in-progress" onClick={() => handleGenerarVisita(n)} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                          <FileText size={14} /> Continuar Inspección
                                        </button>
                                      ) : (
                                        <button className="btn-small btn-inspect" onClick={() => handleGenerarVisita(n)} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                          <Play size={14} /> Iniciar Inspección
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>

                      {/* Controles de Paginación */}
                      {totalPages > 1 && (
                        <div className="pagination">
                          <button className="btn-page" disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)}>Anterior</button>
                          <span className="page-info">Página {currentPage} de {totalPages}</span>
                          <button className="btn-page" disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)}>Siguiente</button>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* Mantenimiento Tab (Visitas) */}
        {activeTab === 'visitas' && (
          <div className="tab-pane">
            {visitas.length === 0 ? <p className="empty-msg">No hay visitas registradas para este establecimiento.</p> : (
              <ul className="timeline">
                {[...visitas]
                  .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
                  .map((v) => (
                  <li key={v.id} className="timeline-item">
                    <div className="timeline-point"></div>
                    <div className="timeline-content card-bg">
                      <div className="timeline-header">
                        <h4>{v.asunto}</h4>
                        <span className="timeline-date">{v.fecha} - Técnico: {v.tecnico}</span>
                        {v.tipo === 'OBRA' ? (
                          <span className="badge-tipo-visita" style={{ background: '#e6fffa', color: '#047857', border: '1px solid #b2f5ea', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><HardHat size={13} /> Obra</span>
                        ) : v.tipo === 'PATRIMONIO' ? (
                          <span className="badge-tipo-visita" style={{ background: '#eef2ff', color: '#3730a3', border: '1px solid #e0e7ff', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Box size={13} /> Patrimonio</span>
                        ) : v.tipo === 'MODULARES' ? (
                          <span className="badge-tipo-visita" style={{ background: '#fffbeb', color: '#b45309', border: '1px solid #fef3c7', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Package size={13} /> Módulo</span>
                        ) : v.expediente ? (
                          <span className="badge-tipo-visita ticket" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FileText size={13} /> Atiende Nota</span>
                        ) : (
                          <span className="badge-tipo-visita audit" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckSquare size={13} /> Auditoría General</span>
                        )}
                      </div>
                      {v.expediente && <span className="timeline-exp">Exp / Nota: {v.expediente}</span>}
                      <p className="timeline-comentarios">{v.comentarios}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Módulos Tab (Solicitudes) */}
        {activeTab === 'modulos' && (
          <div className="tab-pane">
            {solicitudes.length === 0 ? <p className="empty-msg">No hay solicitudes de módulos registradas.</p> : (
              <div className="visitas-grid">
                {solicitudes.map(s => (
                  <div key={s.id} className="info-card card-bg">
                    <div className="timeline-header">
                      <h4>Solicitud de {s.tipo_solicitud}</h4>
                      <span className="timeline-date">Solicitado: {s.fecha_solicitud}</span>
                    </div>
                    <div className="solicitud-items">
                      <label>Items Solicitados:</label>
                      <ul>
                        {s.items.map((it, idx) => (
                          <li key={idx} className="danger-item" style={{ color: '#2d3748' }}>
                            🔹 {it.articulo} (Cant: {it.cantidad}) - <span className="status-badge entregado">{it.estado}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#718096' }}>Origen: {s.origen}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Obras Tab */}
        {activeTab === 'obras' && (
          <div className="tab-pane">
            <div className="section-header-flex" style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}><HardHat size={18} /> Plan de Obras y Mejoras ({obras.length})</h3>
              <button 
                className="btn-small btn-inspect" 
                style={{ background: showObraForm ? '#e53e3e' : '#38a169', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                onClick={() => setShowObraForm(!showObraForm)}
              >
                {showObraForm ? <X size={14} /> : <Plus size={14} />}
                <span>{showObraForm ? 'Cancelar' : 'Registrar Nueva Obra'}</span>
              </button>
            </div>

            {showObraForm && (
              <div className="info-card card-bg" style={{ marginBottom: '1.5rem', border: '2px solid #38a169', background: '#f0fff4' }}>
                <h4 style={{ margin: 0 }}>Cargar Nueva Obra para este CUE</h4>
                <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginTop: '0.75rem' }}>
                  <div className="form-group"><label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Nombre de Obra:</label> <input type="text" placeholder="Ej: Refacción Techos" style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e0', borderRadius: '4px' }} /></div>
                  <div className="form-group"><label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Empresa adjudicada:</label> <input type="text" placeholder="Ej: Constructora S.A." style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e0', borderRadius: '4px' }} /></div>
                  <div className="form-group"><label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Monto del Contrato:</label> <input type="text" placeholder="Ej: $ 12.000.000" style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e0', borderRadius: '4px' }} /></div>
                  <div className="form-group"><label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Fecha Inicio Estimada:</label> <input type="date" style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e0', borderRadius: '4px' }} /></div>
                  <div className="form-group"><label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Fecha Fin Estimada:</label> <input type="date" style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e0', borderRadius: '4px' }} /></div>
                  <div className="form-group"><label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Expediente Origen:</label> <input type="text" placeholder="Ej: 0637/24" style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e0', borderRadius: '4px' }} /></div>
                  <div className="form-group"><label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Nº Resolución:</label> <input type="text" placeholder="Ej: RES-0842/26" style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e0', borderRadius: '4px' }} /></div>
                  <div className="form-group">
                    <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Prioridad:</label>
                    <select style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e0', borderRadius: '4px', background: '#fff' }}>
                      <option value="BAJA">Baja</option>
                      <option value="NORMAL" selected>Normal</option>
                      <option value="ALTA">Alta</option>
                      <option value="URGENTE">Urgente</option>
                    </select>
                  </div>
                </div>
                <button className="btn-small btn-inspect" style={{ width: '100%', marginTop: '1rem', background: '#38a169', justifyContent: 'center' }} onClick={() => setShowObraForm(false)}>
                  💾 Guardar Obra en CUE
                </button>
              </div>
            )}

            {obras.length === 0 ? <p className="empty-msg">No hay obras registradas para este establecimiento.</p> : (
              <div className="visitas-grid">
                {obras.map(o => (
                  <div key={o.id} className="info-card card-bg">
                    <div className="timeline-header">
                      <h4>{o.nombre}</h4>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <span className={`status-badge ${o.prioridad === 'URGENTE' || o.prioridad === 'ALTA' ? 'danger' : 'regular'}`} style={{ whiteSpace: 'nowrap', fontStyle: 'normal', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <AlertTriangle size={12} /> {o.prioridad || 'NORMAL'}
                        </span>
                        <span className={`status-badge ${o.estado === 'EJECUCIÓN' ? 'entregado' : 'regular'}`} style={{ whiteSpace: 'nowrap' }}>
                          {o.estado}
                        </span>
                      </div>
                    </div>
                    <p className="timeline-comentarios" style={{ fontSize: '0.88rem', color: '#4a5568', margin: 0 }}>Empresa: <b>{o.empresa}</b></p>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.2rem', marginBottom: '0.5rem' }}>
                      {o.expediente_origen && <span style={{ fontSize: '0.75rem', color: '#718096', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FileText size={12} /> Exp: <b>{o.expediente_origen}</b></span>}
                      {o.resolucion && <span style={{ fontSize: '0.75rem', color: '#718096', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FileText size={12} /> Res: <b>{o.resolucion}</b></span>}
                    </div>
                    
                    <div className="surface-stats" style={{ marginTop: '0.5rem' }}>
                      <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Avance de Obra</span>
                        <b>{o.avance_porcentaje}%</b>
                      </label>
                      <div className="progress-bar-container">
                        <div className="progress-fill occupied" style={{ width: `${o.avance_porcentaje}%`, background: 'linear-gradient(to right, #38a169, #48bb78)' }}></div>
                      </div>
                    </div>

                    {/* Hitos de Inspección */}
                    {o.controles && (
                      <div className="obras-controles" style={{ marginTop: '1.25rem', borderTop: '1px dashed #edf2f7', paddingTop: '0.75rem' }}>
                        <label style={{ fontSize: '0.82rem', color: '#4a5568', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.6rem' }}><CheckSquare size={14} /> Control de Inspecciones (Hitos)</label>
                        <div className="hitos-timeline" style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', padding: '0 0.5rem' }}>
                          <div className="hitos-line" style={{ position: 'absolute', top: '10px', left: '12%', right: '12%', height: '2px', background: '#e2e8f0', zIndex: 0 }}></div>
                          {o.controles.map((c, idx) => (
                            <div key={idx} className="hito-item" style={{ textAlign: 'center', flex: 1, zIndex: 1, position: 'relative' }}>
                              <div className={`hito-dot ${c.estado === 'REALIZADO' ? 'done' : 'pending'}`} style={{ 
                                width: '20px', height: '20px', borderRadius: '50%', 
                                background: c.estado === 'REALIZADO' ? '#38a169' : '#fff', 
                                border: `2px solid ${c.estado === 'REALIZADO' ? '#38a169' : '#cbd5e0'}`, 
                                margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#fff', fontSize: '0.7rem', fontWeight: 'bold'
                              }}>
                                {c.estado === 'REALIZADO' ? '✓' : ''}
                              </div>
                              <span style={{ fontSize: '0.68rem', display: 'block', marginTop: '0.35rem', fontWeight: 600, color: c.estado === 'REALIZADO' ? '#2d3748' : '#a0aec0' }}>{c.hito}</span>
                              {c.fecha_visita && <span style={{ fontSize: '0.6rem', color: '#718096', display: 'block' }}>{c.fecha_visita}</span>}
                            </div>
                          ))}
                        </div>

                        {/* Botón rápido de Acción si hay pendientes */}
                        {o.controles.some(c => c.estado === 'PENDIENTE') && (
                          <button className="btn-small btn-inspect" style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Plus size={13} /> Registrar Siguiente Visita de Control
                          </button>
                        )}
                      </div>
                    )}

                    <div className="note-expanded-actions" style={{ marginTop: '1rem', paddingTop: '0.75rem' }}>
                      <div className="expanded-meta">
                        <span>Inicio: <b>{o.fecha_inicio}</b></span>
                        <span>Fin Est.: <b>{o.fecha_fin_estimada}</b></span>
                      </div>
                      <span style={{ fontWeight: 700, color: '#2d3748' }}>{o.monto}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Fotos/Planos Tab */}
        {activeTab === 'fotos' && (
          <div className="tab-pane">
            <div className="fotos-grid">
              <div className="foto-item card-bg">
                <div className="timeline-header">
                  <h4>Frente / Fachada Principal</h4>
                </div>
                <img src={fachadaImg} alt="Fachada Escuela" className="img-gallery" />
              </div>
              <div className="foto-item card-bg">
                <div className="timeline-header">
                  <h4>Plano Esquematico</h4>
                </div>
                <img src={planoImg} alt="Plano Esquematico" className="img-gallery" />
              </div>
            </div>
          </div>
        )}

        {/* Patrimonio Tab */}
        {activeTab === 'patrimonio' && (
          <div className="tab-pane">
            {inventario.length === 0 ? <p className="empty-msg">No hay inventario registrado.</p> : (
              <div className="visitas-grid">
                {inventario.map(p => (
                  <div key={p.id} className="info-card card-bg">
                    <div className="timeline-header" style={{ alignItems: 'flex-start' }}>
                      <h4 style={{ margin: 0 }}>{p.articulo}</h4>
                      <span className={`status-badge ${p.estado === 'BUENO' ? 'entregado' : p.estado === 'PARA_REPARAR' ? 'regular' : 'danger'}`} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.estado === 'BUENO' ? '#10b981' : p.estado === 'PARA_REPARAR' ? '#f59e0b' : '#ef4444' }}></span>
                        {p.estado === 'BUENO' ? 'EN ESCUELA' : p.estado === 'PARA_REPARAR' ? 'RETIRADO (Taller)' : 'DE BAJA'}
                      </span>
                    </div>
                    
                    <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <p style={{ fontSize: '0.85rem', color: '#4a5568' }}>📍 Ubicación: <b>{p.ubicacion || 'S/D'}</b></p>
                      <p style={{ fontSize: '0.82rem', color: '#718096' }}>ID Patrimonio: <b>{p.patrimonio_id}</b></p>
                      {p.fecha_retiro && <p style={{ fontSize: '0.82rem', color: '#718096' }}>Fecha Retiro: {p.fecha_retiro}</p>}
                    </div>

                    {p.expediente && (
                      <div style={{ marginTop: '0.6rem', background: '#fffbeb', padding: '0.5rem', borderRadius: '6px', border: '1px solid #fef3c7', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <FileText size={14} color="#b45309" /> <span style={{ fontSize: '0.8rem', color: '#b45309', fontWeight: 600 }}>Vinculado a Nota: {p.expediente}</span>
                      </div>
                    )}

                    {p.comentarios && (
                      <p style={{ fontStyle: 'italic', fontSize: '0.8rem', color: '#718096', marginTop: '0.6rem', background: '#f7fafc', padding: '0.5rem', borderRadius: '6px' }}>
                        "{p.comentarios}"
                      </p>
                    )}

                    <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #edf2f7', display: 'flex', gap: '0.5rem' }}>
                      {p.estado === 'BUENO' ? (
                        <>
                          <button className="btn-small btn-inspect" style={{ flex: 1, justifyContent: 'center', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FileText size={13} /> Enviar a Reparar</button>
                          <button className="btn-small" style={{ flex: 1, justifyContent: 'center', fontSize: '0.75rem', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><X size={13} /> Dar de Baja</button>
                        </>
                      ) : p.estado === 'PARA_REPARAR' ? (
                        <button className="btn-small btn-inspect entregado" style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><RotateCcw size={14} /> Registrar Retorno de Taller</button>
                      ) : (
                        <button className="btn-small btn-disabled" disabled style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Lock size={14} /> Bien de Baja Definitiva</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
