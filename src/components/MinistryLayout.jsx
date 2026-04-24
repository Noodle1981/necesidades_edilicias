import React, { useState, useEffect } from 'react';

export default function MinistryLayout({ children, title = "Necesidades Edilicias", currentView, onNavigate }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Handle mobile responsiveness
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setSidebarOpen(false);
            } else {
                setSidebarOpen(true);
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const menuItems = [
        { id: 'establecimientos', label: 'Establecimientos', icon: 'fas fa-school' },
        { id: 'obras', label: 'Obras Edilicias', icon: 'fas fa-tools' },
        { id: 'visitas', label: 'Visitas Técnicas', icon: 'fas fa-clipboard-list' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans overflow-hidden">
            {/* Sidebar Desktop */}
            <aside 
                className={`fixed inset-y-0 left-0 z-50 transition-all duration-300 ease-in-out bg-brand-orange shadow-2xl flex flex-col ${
                    sidebarOpen ? 'w-64' : 'w-20'
                } hidden lg:flex`}
            >
                {/* Sidebar Header */}
                <div className="h-20 flex items-center px-6 border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="shrink-0 flex items-center justify-center">
                            <img src="/logoblanco.svg" alt="Logo" className={`${sidebarOpen ? 'h-10' : 'h-8'} w-auto transition-all`} />
                        </div>
                    </div>
                </div>

                {/* Sidebar Links */}
                <div className="flex-1 overflow-y-auto px-3 py-6 space-y-1 custom-scrollbar">
                    <div className={`px-4 mb-4 text-[10px] uppercase font-black tracking-widest text-white/40 ${!sidebarOpen && 'hidden'}`}>
                        Menú Principal
                    </div>
                    
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={`w-full flex items-center h-12 rounded-xl transition-all duration-200 group relative ${
                                currentView === item.id || (item.id === 'establecimientos' && currentView === 'detalle')
                                    ? 'bg-white text-brand-orange shadow-lg font-black translate-x-1' 
                                    : 'text-white hover:bg-white/10 font-bold'
                            } ${!sidebarOpen ? 'px-0 justify-center' : 'px-4 gap-4'}`}
                        >
                            <div className={`flex items-center justify-center shrink-0 ${!sidebarOpen ? 'w-full' : 'w-5'}`}>
                                <i className={`${item.icon} ${currentView === item.id || (item.id === 'establecimientos' && currentView === 'detalle') ? 'text-brand-orange' : 'text-white/60 group-hover:text-white'} transition-colors ${!sidebarOpen ? 'text-lg' : 'text-sm'}`}></i>
                            </div>
                            {sidebarOpen && <span className="truncate text-sm tracking-tight">{item.label}</span>}
                            {sidebarOpen && currentView === item.id && (
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-brand-orange rounded-l-full"></div>
                            )}
                        </button>
                    ))}

                    <div className="pt-4 mt-4 border-t border-white/10">
                        <button
                            className={`w-full flex items-center h-12 rounded-xl transition-all duration-200 bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white ${!sidebarOpen ? 'px-0 justify-center' : 'px-4 gap-4'}`}
                        >
                            <div className={`flex items-center justify-center shrink-0 ${!sidebarOpen ? 'w-full' : 'w-5'}`}>
                                <i className={`fas fa-download ${!sidebarOpen ? 'text-lg' : 'text-sm'}`}></i>
                            </div>
                            {sidebarOpen && <span className="truncate text-xs font-black uppercase tracking-widest">Instalar App</span>}
                        </button>
                    </div>
                </div>

                {/* Sidebar Footer */}
                <div className="p-4 border-t border-white/10 shrink-0">
                    <button 
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="w-full flex items-center justify-center p-2 rounded-xl hover:bg-white/10 text-white transition-colors"
                    >
                        <i className={`fas ${sidebarOpen ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
                    </button>
                </div>
            </aside>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-[60] lg:hidden">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
                    <aside className="fixed inset-y-0 left-0 w-72 bg-brand-orange shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">
                        <div className="h-20 flex items-center justify-between px-6 border-b border-white/10 shrink-0">
                            <img src="/logoblanco.svg" alt="Logo" className="h-10 w-auto" />
                            <button onClick={() => setMobileMenuOpen(false)} className="text-white hover:text-white/70 transition">
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}
                                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-colors font-black text-sm ${
                                        currentView === item.id ? 'bg-white text-brand-orange shadow-lg' : 'text-white hover:bg-white/10'
                                    }`}
                                >
                                    <i className={`${item.icon} w-5 text-center ${currentView === item.id ? 'text-brand-orange' : 'text-white/60'}`}></i>
                                    {item.label}
                                </button>
                            ))}
                            
                            <div className="pt-4 mt-2 border-t border-white/10">
                                <button
                                    className="w-full flex items-center gap-4 px-4 py-3 rounded-xl bg-white/10 text-white font-black text-sm border border-white/10 shadow-inner"
                                >
                                    <i className="fas fa-download w-5 text-center"></i>
                                    Instalar App
                                </button>
                            </div>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
                sidebarOpen ? 'lg:pl-64' : 'lg:pl-20'
            }`}>
                {/* Top Navbar */}
                <header className="sticky top-0 z-40 bg-white border-b border-gray-100 h-16 shrink-0 shadow-sm">
                    <div className="h-full flex items-center justify-between px-6">
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={() => setMobileMenuOpen(true)}
                                className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                            >
                                <i className="fas fa-bars text-xl"></i>
                            </button>
                            <h1 className="text-lg font-black text-gray-800 tracking-tight hidden sm:block">
                                {currentView === 'detalle' ? 'Detalle de Establecimiento' : title}
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex flex-col text-right hidden sm:flex">
                                <span className="text-xs font-black leading-none text-black">Omar Olivera</span>
                                <span className="text-[9px] uppercase font-black tracking-tighter text-brand-orange">Administrador</span>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center font-black shadow-md border-2 border-white">
                                O
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Container */}
                <main className="flex-1 overflow-y-auto bg-[#fcfcfc] custom-scrollbar">
                    <div className="p-6 lg:p-10 max-w-[1600px] mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.1); }
                
                aside .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
                aside .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
            `}} />
        </div>
    );
}
