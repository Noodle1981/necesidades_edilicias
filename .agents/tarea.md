para implementar la nueva configuración de colores, las fuentes, y el código del componente MinistryLayout adaptado para tu proyecto.

Guía de Estilo: Ministerio de Educación

# Estilo Visual: Ministerio de Educación

Para replicar el estilo de 'Establecimientos' en este proyecto, sigue estos pasos:

## 1. Configuración de Colores (tailwind.config.js)
Añade la paleta oficial al objeto `theme.extend`:

```javascript
colors: {
  brand: {
    orange: '#FE8204', // Naranja Principal
    yellow: '#FADC3C',
    red: '#E43C2F',
  },
},
fontFamily: {
  sans: ['Inter', 'sans-serif'],
},

2. Recursos Globales (index.html)
Añade estas líneas en el <head> para las fuentes y los iconos:

<link href="https://fonts.bunny.net/css?family=inter:400,500,600,700,800&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />

3. Componente de Layout (src/components/MinistryLayout.jsx)
Este es el componente que crea la barra lateral naranja y el diseño profesional:

import React, { useState, useEffect } from 'react';

export default function MinistryLayout({ children, title = "Gestión Educativa" }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 transition-all duration-300 bg-brand-orange shadow-2xl flex flex-col ${sidebarOpen ? 'w-64' : 'w-20'} hidden lg:flex`}>
                <div className="h-16 flex items-center px-6 border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0">
                            <i className="fas fa-graduation-cap text-brand-orange"></i>
                        </div>
                        {sidebarOpen && <span className="text-sm font-black text-white truncate">{title}</span>}
                    </div>
                </div>
                {/* Aquí irían tus links */}
                <div className="flex-1 p-4 text-white/40 text-[10px] font-black uppercase tracking-widest">
                    {sidebarOpen && "Menú Principal"}
                </div>
                <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-4 border-t border-white/10 text-white hover:bg-white/10 transition">
                    <i className={`fas ${sidebarOpen ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
                </button>
            </aside>

            {/* Main Content */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'lg:pl-64' : 'lg:pl-20'}`}>
                <header className="sticky top-0 z-40 bg-white border-b border-gray-100 h-16 flex items-center justify-between px-6 shadow-sm">
                    <img src="/images/logoMinisterio.png" alt="M.E." className="h-10 w-auto" />
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center font-black">U</div>
                    </div>
                </header>
                <main className="p-6 lg:p-10 max-w-[1600px] mx-auto w-full">
                    {children}
                </main>
            </div>
        </div>
    );
}

4. Aplicación
Envuelve tu App.jsx con el MinistryLayout.


Puedes guardar este contenido como `instrucciones_estilo.md` dentro de tu carpeta `.agents` y cualquier asistente (incluyéndome a mí en una sesión futura) sabrá exactamente qué hacer para mantener la consistencia visual. 

¡Ya tienes los cimientos de la "locura" listos para aplicar!
