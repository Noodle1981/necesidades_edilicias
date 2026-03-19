import React, { useEffect, useState } from 'react';
import './Navbar.css';
import logo from '../assets/logo-blanco.svg';
import { getOfflineVisitas, syncOfflineVisitas } from '../services/api';

export default function Navbar({ currentView, onNavigate }) {
  const [offlineCount, setOfflineCount] = useState(0);

  useEffect(() => {
    // Polling simple para actualizar el contador de notas offline
    const interval = setInterval(() => {
      const items = getOfflineVisitas();
      setOfflineCount(items.length);
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

  const handleSync = async () => {
    const res = await syncOfflineVisitas();
    if (res.success) {
      alert(`✅ Sincronizadas ${res.count} visitas con éxito.`);
      setOfflineCount(0);
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">
          <img src={logo} alt="Logo Institucional" className="nav-img" />
        </div>
        <ul className="nav-links">
          <li>
            <a 
              href="#" 
              className={currentView === 'establecimientos' || currentView === 'detalle' ? 'active' : ''} 
              onClick={(e) => { e.preventDefault(); onNavigate('establecimientos'); }}
            >
              Establecimientos
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className={currentView === 'dashboard' ? 'active' : ''} 
              onClick={(e) => { e.preventDefault(); onNavigate('dashboard'); }}
            >
              Dashboard
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className={currentView === 'obras' ? 'active' : ''} 
              onClick={(e) => { e.preventDefault(); onNavigate('obras'); }}
            >
              Obras
            </a>
          </li>
          <li>
            <a 
              href="#" 
              className={currentView === 'visitas' ? 'active' : ''} 
              onClick={(e) => { e.preventDefault(); onNavigate('visitas'); }}
            >
              Visitas
            </a>
          </li>
          {/* ... otros links ... */}
        </ul>
        <div className="nav-actions">
          {offlineCount > 0 && (
            <button className="btn-sync" onClick={handleSync}>
              🔄 Sincronizar ({offlineCount})
            </button>
          )}
          <button className="btn-secondary-nav">Perfil</button>
        </div>
      </div>
    </nav>
  );
}
