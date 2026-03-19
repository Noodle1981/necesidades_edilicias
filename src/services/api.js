// src/services/api.js
import db from '../mocks/db.json';

const USE_MOCK = true;
const SIMULATED_DELAY = 600; 

const simulateNetwork = (data) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(data);
    }, SIMULATED_DELAY);
  });
};

/**
 * SERVICIOS - EDIFICIOS (CUI)
 */
export const getEdificioByCUI = async (cui) => {
  if (USE_MOCK) {
    const edificio = db.edificios.find(e => e.cui === cui);
    return simulateNetwork(edificio || null);
  }
  const res = await fetch(`/api/edificios/${cui}`);
  return res.json();
};

/**
 * SERVICIOS - ESTABLECIMIENTOS (CUE)
 */
export const getEstablecimientos = async () => {
  if (USE_MOCK) {
    // Para simplificar la tabla, inyectamos el Departamento y Dirección desde Edificios
    const mapped = db.establecimientos.map(est => {
      const edificio = db.edificios.find(e => e.cui === est.cui);
      return {
        ...est,
        departamento: edificio ? edificio.departamento : 'S/D',
        direccion: edificio ? edificio.direccion : 'S/D'
      };
    });
    return simulateNetwork(mapped);
  }
  const res = await fetch('/api/establecimientos');
  return res.json();
};

export const getEstablecimientosByCUI = async (cui) => {
  if (USE_MOCK) {
    const items = db.establecimientos.filter(e => e.cui === cui);
    return simulateNetwork(items);
  }
  const res = await fetch(`/api/establecimientos?cui=${cui}`);
  return res.json();
};

/**
 * SERVICIOS - VISITAS
 */
export const getVisitasByEstablecimiento = async (cue) => {
  if (USE_MOCK) {
    return simulateNetwork(db.visitas.filter(v => v.cue_establecimiento === cue));
  }
  const res = await fetch(`/api/visitas?cue_establecimiento=${cue}`);
  return res.json();
};

/**
 * SERVICIOS - NOTAS
 */
export const getNotasByEstablecimiento = async (cue) => {
  if (USE_MOCK) {
    return simulateNetwork(db.notas.filter(n => n.cue_establecimiento === cue));
  }
  const res = await fetch(`/api/notas?cue_establecimiento=${cue}`);
  return res.json();
};

/**
 * SERVICIOS - DEPÓSITO
 */
export const getSolicitudesDepositoByCUE = async (cue) => {
  if (USE_MOCK) {
    return simulateNetwork(db.solicitudes_deposito.filter(s => s.cue_establecimiento === cue));
  }
  const res = await fetch(`/api/deposito/solicitudes?cue_establecimiento=${cue}`);
  return res.json();
};

/**
 * SERVICIOS - PATRIMONIO
 */
export const getInventarioPatrimonioByCUE = async (cue) => {
  if (USE_MOCK) {
    return simulateNetwork(db.inventario_patrimonio.filter(p => p.cue_establecimiento === cue));
  }
  const res = await fetch(`/api/patrimonio/inventario?cue_establecimiento=${cue}`);
  return res.json();
};

/**
 * SERVICIOS - OBRAS
 */
export const getObrasByCUE = async (cue) => {
  if (USE_MOCK) {
    return simulateNetwork(db.obras ? db.obras.filter(o => o.cue_establecimiento === cue) : []);
  }
  const res = await fetch(`/api/obras?cue_establecimiento=${cue}`);
  return res.json();
};

/**
 * SERVICIOS - OBRAS GLOBAL
 */
export const getObras = async () => {
  if (USE_MOCK) {
    const mapped = db.obras.map(o => {
      const est = db.establecimientos.find(e => e.cue === o.cue_establecimiento);
      return { ...o, establecimiento_nombre: est ? est.establecimiento : 'S/D' };
    });
    return simulateNetwork(mapped);
  }
  const res = await fetch('/api/obras');
  return res.json();
};

/**
 * SERVICIOS - VISITAS GLOBAL
 */
export const getVisitasGlobal = async () => {
  if (USE_MOCK) {
    const mapped = db.visitas.map(v => {
      const est = db.establecimientos.find(e => e.cue === v.cue_establecimiento);
      return { ...v, establecimiento_nombre: est ? est.establecimiento : 'S/D' };
    });
    return simulateNetwork(mapped);
  }
  const res = await fetch('/api/visitas');
  return res.json();
};

/**
 * SERVICIOS - NOTAS GLOBAL
 */
export const getNotasGlobal = async () => {
  if (USE_MOCK) return simulateNetwork(db.notas || []);
  const res = await fetch('/api/notas');
  return res.json();
};

/**
 * GUARDAR - VISITAS (MOCK + OFFLINE)
 */
export const saveVisita = async (nuevaVisita) => {
  // Simulación de Modo Offline forzado por el usuario (para pruebas)
  const isOffline = window.FORCED_OFFLINE === true;

  if (isOffline) {
    const offlineVisitas = JSON.parse(localStorage.getItem('offline_visitas') || '[]');
    const freshVisita = { 
      id: `v_offline_${Date.now()}`, 
      ...nuevaVisita,
      offline: true // Bandera para saber que está sin sincronizar
    };
    offlineVisitas.push(freshVisita);
    localStorage.setItem('offline_visitas', JSON.stringify(offlineVisitas));
    
    // Devolvemos el objeto guardado localmente
    return simulateNetwork({ ...freshVisita, savedOffline: true });
  }

  if (USE_MOCK) {
    const freshVisita = { 
      id: `v_${Date.now()}`, 
      ...nuevaVisita 
    };
    db.visitas.push(freshVisita);
    return simulateNetwork(freshVisita);
  }

  const res = await fetch('/api/visitas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevaVisita)
  });
  return res.json();
};

/**
 * SERVICIOS - OFFLINE SYNC
 */
export const getOfflineVisitas = () => {
  return JSON.parse(localStorage.getItem('offline_visitas') || '[]');
};

export const syncOfflineVisitas = async () => {
  if (USE_MOCK) {
    const offlineVisitas = getOfflineVisitas();
    if (offlineVisitas.length === 0) return { success: true, count: 0 };

    // Pasar de LocalStorage a la base Mock centralizada
    offlineVisitas.forEach(v => {
      const { offline, savedOffline, ...cleanVisita } = v; // Limpiar banderas
      db.visitas.push({ ...cleanVisita, id: `v_sync_${Date.now()}_${Math.random()}` });
    });

    // Limpiar LocalStorage
    localStorage.removeItem('offline_visitas');
    return simulateNetwork({ success: true, count: offlineVisitas.length });
  }
};
