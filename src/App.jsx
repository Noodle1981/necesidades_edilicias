import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Card from './components/Card'
import EstablecimientosTable from './components/EstablecimientosTable'
import EstablecimientoDetail from './components/EstablecimientoDetail'
import { getObras } from './services/api'
import VisitasGlobal from './components/VisitasGlobal'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('establecimientos');
  const [selectedEstablecimiento, setSelectedEstablecimiento] = useState(null);
  const [obras, setObras] = useState([]);
  const [visitaFilterCue, setVisitaFilterCue] = useState(null); // Filtro CUE para visitas

  useEffect(() => {
    if (currentView === 'obras') {
      getObras().then(setObras);
    }
  }, [currentView]);

  const handleDetailsView = (est) => {
    setSelectedEstablecimiento(est);
    setCurrentView('detalle');
  };

  return (
    <>
      <Navbar currentView={currentView} onNavigate={setCurrentView} />
      <main className="main-content">
        {currentView === 'dashboard' && (
          <>
            <section className="hero-section">
              <div className="hero-content">
                <h1 className="hero-title">
                  Bienvenido a <span className="gradient-text">NovaDash</span>
                </h1>
                <p className="hero-subtitle">
                  Gestiona tus proyectos con una interfaz moderna, rápida y elegante.
                </p>
              </div>
            </section>
            <section className="dashboard-grid">
              <Card title="Proyectos Activos" value="12" icon="🚀" change="+2" positive={true} />
              <Card title="Presupuesto" value="$45,200" icon="📊" change="+15%" positive={true} />
              <Card title="Tareas Pendientes" value="7" icon="✅" change="-3" positive={false} />
              <Card title="Productividad" value="94%" icon="⚡" change="+4%" positive={true} />
            </section>
          </>
        )}

        {currentView === 'establecimientos' && (
          <div style={{ width: '100%', padding: '0 1rem' }}>
            <EstablecimientosTable onViewDetails={handleDetailsView} />
          </div>
        )}

        {currentView === 'detalle' && selectedEstablecimiento && (
          <div style={{ width: '100%', padding: '0 1rem' }}>
            <EstablecimientoDetail 
              establecimiento={selectedEstablecimiento} 
              onBack={() => setCurrentView('establecimientos')} 
              onViewVisitasGlobal={(cue) => { setVisitaFilterCue(cue); setCurrentView('visitas'); }}
            />
          </div>
        )}

        {currentView === 'visitas' && (
          <div style={{ width: '100%', padding: '0 1rem' }}>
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

        {currentView === 'obras' && (
          <div style={{ width: '100%', padding: '0 2rem' }}>
            <h2 style={{ marginBottom: '1rem', color: '#2d3748' }}>📊 Panel General de Obras Edilicias</h2>
            {obras.length === 0 ? <p>Cargando obras...</p> : (
              <div className="visitas-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
                {obras.map(o => (
                  <div key={o.id} className="info-card card-bg" style={{ padding: '1.25rem', borderRadius: '12px', background: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#2d3748' }}>{o.nombre}</h4>
                        <span className={`status-badge ${o.estado === 'EJECUCIÓN' ? 'entregado' : 'regular'}`} style={{ whiteSpace: 'nowrap', fontSize: '0.65rem' }}>{o.estado}</span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: '#718096', margin: '0.35rem 0' }}>🏫 Escuela: <b style={{ color: '#4a5568' }}>{o.establecimiento_nombre}</b></p>
                      <p style={{ fontSize: '0.78rem', color: '#718096', margin: 0 }}>Empresa: {o.empresa}</p>
                      {o.prioridad && (
                        <span className={`status-badge ${o.prioridad === 'URGENTE' || o.prioridad === 'ALTA' ? 'danger' : 'regular'}`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', marginTop: '0.4rem', display: 'inline-block' }}>
                          🚨 Prioridad {o.prioridad}
                        </span>
                      )}
                    </div>
                    
                    <div style={{ marginTop: '1rem', borderTop: '1px solid #edf2f7', paddingTop: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                        <span>Avance</span>
                        <b>{o.avance_porcentaje}%</b>
                      </div>
                      <div className="progress-bar-container" style={{ height: '6px', background: '#edf2f7', borderRadius: '3px' }}>
                        <div className="progress-fill" style={{ width: `${o.avance_porcentaje}%`, height: '100%', borderRadius: '3px', background: 'linear-gradient(to right, #38a169, #48bb78)' }}></div>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: '#2d3748', fontWeight: 'bold', marginTop: '0.5rem', textAlign: 'right', marginBlockEnd: 0 }}>{o.monto}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </>
  )
}

export default App
