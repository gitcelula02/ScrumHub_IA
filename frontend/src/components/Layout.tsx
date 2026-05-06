import React, { useState } from 'react';
import { Outlet, Link, useLocation, useMatch, useNavigate } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { 
  Settings, 
  User,
  Search,
  ChevronLeft,
  Command,
  Kanban,
  Sparkles,
  Zap,
  ListTodo,
  Box,
  Files,
  GitBranch,
  LogOut,
  X,
  History as HistoryIcon,
  Rocket,
  Bell,
  Code,
  Activity
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { ThemeToggle } from '@/components/ThemeToggle';
import { MagneticButton } from '@/components/MagneticButton';
import { ActivityFeed } from '@/components/ActivityFeed';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const projectMatch = useMatch({ from: '/projects/$projectId', shouldThrow: false });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [activeActivity, setActiveActivity] = useState('explorer');
  const [rightPanelTab, setRightPanelTab] = useState<'ai' | 'activity'>('ai');

  const activities = [
    { id: 'explorer', icon: Files, label: 'Proyectos', path: '/' },
    { id: 'board', icon: Kanban, label: 'Tablero', path: projectMatch ? `/projects/${projectMatch.params.projectId}` : null },
    { id: 'ai', icon: Sparkles, label: 'AI Copilot', path: '/ai-chat' },
    { id: 'search', icon: Search, label: 'Búsqueda Global', path: '#' },
    { id: 'git', icon: GitBranch, label: 'Control de Versiones', path: '#' },
    { id: 'extensions', icon: Box, label: 'Extensiones AI', path: '#' },
  ];

  const bottomActivities = [
    { id: 'profile', icon: User, label: 'Perfil' },
    { id: 'settings', icon: Settings, label: 'Configuración' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate({ to: '/login' });
  };

  return (
    <div className="flex flex-col h-screen bg-vscode-bg overflow-hidden text-vscode-text font-sans">
      
      {/* VS Code Style Header (Title Bar) */}
      <header className="h-9 border-b border-white/5 flex items-center justify-between px-3 bg-vscode-activity-bar select-none z-50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-2">
            <img src="/assets/logo.png" alt="Logo" className="w-5 h-5 object-contain" />
            <span className="text-[11px] font-bold text-vscode-text opacity-90 uppercase tracking-[0.2em]">ScrumHub AI</span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-[11px] opacity-40 px-4 border-l border-white/5">
            <span>Archivo</span>
            <span>Editar</span>
            <span>Selección</span>
            <span>Ver</span>
            <span>Ir</span>
            <span>Terminal</span>
            <span>Ayuda</span>
          </div>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-4 bg-vscode-bg/80 border border-white/5 rounded-md px-4 py-1 h-6 w-[400px] max-w-[40%] group focus-within:w-[500px] transition-all">
          <Search size={12} className="opacity-40 group-focus-within:text-vscode-blue group-focus-within:opacity-100" />
          <input 
            type="text" 
            placeholder="Buscar archivos, tareas o épicas (⌘ P)" 
            className="bg-transparent border-none outline-none text-[10px] w-full placeholder:text-vscode-text/30"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 mr-4 opacity-40 text-[10px]">
            <Command size={12} /> <span>P</span>
          </div>
          <div className="flex items-center gap-2 px-2 hover:bg-white/5 rounded transition-all cursor-pointer group">
            <div className="w-5 h-5 rounded bg-linear-to-tr from-vscode-blue to-accent-purple p-[1px]">
              <div className="w-full h-full rounded bg-vscode-bg flex items-center justify-center text-[8px] font-black">JD</div>
            </div>
            <span className="text-[10px] opacity-40 group-hover:opacity-100">Juan Diego</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Activity Bar (VS Code Narrow Left Bar) */}
        <nav className="w-12 bg-vscode-activity-bar border-r border-white/5 flex flex-col items-center py-4 z-40 select-none">
          <div className="flex flex-col gap-2 w-full">
            {activities.map(activity => (
              <div key={activity.id} className="relative group">
                {activity.path ? (
                  <Link
                    to={activity.path}
                    onClick={() => setActiveActivity(activity.id)}
                    className={cn(
                      "w-12 h-12 flex items-center justify-center transition-all relative group",
                      (location.pathname === activity.path || activeActivity === activity.id)
                        ? "text-white"
                        : "text-vscode-text hover:text-white"
                    )}
                    aria-label={activity.label}
                    title={activity.label}
                  >
                    <activity.icon size={24} strokeWidth={1.5} className={cn(
                      "transition-transform",
                      (location.pathname === activity.path || activeActivity === activity.id) ? "scale-100" : "scale-90 group-hover:scale-100"
                    )} />
                    {(location.pathname === activity.path || activeActivity === activity.id) && (
                      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-vscode-blue shadow-[0_0_8px_rgba(47,129,247,0.5)]" />
                    )}
                  </Link>
                ) : (
                  <button
                    onClick={() => setActiveActivity(activity.id)}
                    className={cn(
                      "w-12 h-12 flex items-center justify-center transition-all relative group",
                      activeActivity === activity.id ? "text-white" : "text-vscode-text hover:text-white"
                    )}
                  >
                    <activity.icon size={24} strokeWidth={1.5} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="mt-auto flex flex-col gap-2 w-full">
            {bottomActivities.map(activity => (
              <button key={activity.id} className="w-12 h-12 flex items-center justify-center text-vscode-text hover:text-white transition-all">
                <activity.icon size={24} strokeWidth={1.5} />
              </button>
            ))}
            <button 
              onClick={handleLogout}
              className="w-12 h-12 flex items-center justify-center text-vscode-text hover:text-accent-red transition-all"
            >
              <LogOut size={22} strokeWidth={1.5} />
            </button>
          </div>
        </nav>
        
        {/* Sidebar (Explorer View) */}
        <aside 
          className={cn(
            "bg-vscode-sidebar border-r border-white/5 flex flex-col transition-all duration-300 z-30 select-none",
            isSidebarOpen ? "w-64" : "w-0 overflow-hidden"
          )}
        >
          <div className="p-4 flex flex-col h-full overflow-hidden">
            <div className="flex items-center justify-between mb-4 px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-60">EXPLORADOR: SCRUMHUB</span>
              <div className="flex items-center gap-1 opacity-40">
                <button className="p-1 hover:bg-white/5 rounded"><Files size={14} /></button>
                <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-white/5 rounded"><ChevronLeft size={14} /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-0.5 custom-scrollbar">
              <details open className="group">
                <summary className="flex items-center gap-2 py-1 px-2 hover:bg-vscode-hover cursor-pointer rounded transition-colors list-none outline-none">
                  <ChevronLeft size={14} className="opacity-40 group-open:-rotate-90 transition-transform" />
                  <span className="text-[11px] font-bold text-white/80">PROYECTOS</span>
                </summary>
                <div className="ml-4 mt-1 space-y-0.5">
                  <Link to="/" className={cn(
                    "flex items-center gap-2 py-1 px-3 rounded text-[11px] no-underline transition-colors",
                    location.pathname === '/' ? "bg-vscode-active/20 text-white border-l-2 border-vscode-blue" : "text-vscode-text hover:bg-vscode-hover hover:text-white"
                  )}>
                    <Box size={14} className="text-vscode-blue opacity-70" />
                    Listado General
                  </Link>
                  <Link to="/ai-chat" className={cn(
                    "flex items-center gap-2 py-1 px-3 rounded text-[11px] no-underline transition-colors",
                    location.pathname === '/ai-chat' ? "bg-vscode-active/20 text-white border-l-2 border-vscode-blue" : "text-vscode-text hover:bg-vscode-hover hover:text-white"
                  )}>
                    <Sparkles size={14} className="text-accent-purple opacity-70" />
                    AI Command Center
                  </Link>
                </div>
              </details>

              {projectMatch && (
                <details open className="group mt-4">
                  <summary className="flex items-center gap-2 py-1 px-2 hover:bg-vscode-hover cursor-pointer rounded transition-colors list-none outline-none">
                    <ChevronLeft size={14} className="opacity-40 group-open:-rotate-90 transition-transform" />
                    <span className="text-[11px] font-bold text-white/80 uppercase tracking-tighter">Proyecto: {projectMatch.params.projectId.substring(0, 8)}...</span>
                  </summary>
                  <div className="ml-4 mt-1 space-y-0.5">
                    {[
                      { label: 'Tablero Kanban', icon: Kanban, to: '/projects/$projectId' },
                      { label: 'Backlog', icon: ListTodo, to: '/projects/$projectId/backlog' },
                      { label: 'Sprint Planner', icon: Zap, to: '/projects/$projectId/sprints' },
                    ].map(item => (
                      <Link 
                        key={item.label}
                        to={item.to as any}
                        params={{ projectId: projectMatch.params.projectId } as any}
                        className={cn(
                          "flex items-center gap-2 py-1 px-3 rounded text-[11px] no-underline transition-colors",
                          location.pathname.includes(item.to.split('$')[0]) ? "bg-vscode-active/20 text-white border-l-2 border-vscode-blue" : "text-vscode-text hover:bg-vscode-hover hover:text-white"
                        )}
                      >
                        <item.icon size={14} className="opacity-60" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </details>
              )}

              <details className="group mt-4 opacity-40">
                <summary className="flex items-center gap-2 py-1 px-2 hover:bg-vscode-hover cursor-pointer rounded transition-colors list-none outline-none">
                  <ChevronLeft size={14} className="group-open:-rotate-90 transition-transform" />
                  <span className="text-[11px] font-bold">DEPENDENCIAS</span>
                </summary>
              </details>
            </div>

            <div className="mt-auto pt-4 border-t border-white/5">
              <div className="p-3 rounded-xl bg-vscode-blue/5 border border-vscode-blue/10 flex items-center gap-3 group cursor-pointer hover:bg-vscode-blue/10 transition-all">
                <div className="w-8 h-8 rounded-lg bg-vscode-blue flex items-center justify-center shrink-0 shadow-lg shadow-vscode-blue/20">
                  <Sparkles size={16} className="text-white" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[10px] font-bold text-white leading-none mb-1">Upgrade Pro</p>
                  <p className="text-[9px] opacity-40 leading-none truncate tracking-tight">Desbloquea RAG avanzado</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area (Editor Surface) */}
        <main className="flex-1 flex flex-col overflow-hidden relative bg-vscode-bg">
          {/* Editor Tabs (Visual Only) */}
          <div className="h-9 bg-vscode-sidebar flex items-center overflow-x-auto scrollbar-hide border-b border-white/5 select-none">
            <div className={cn(
              "h-full flex items-center gap-2 px-4 border-r border-white/5 bg-vscode-bg border-t-2 border-t-vscode-blue min-w-[150px]",
              "text-[11px] font-medium text-white"
            )}>
              <Code size={14} className="text-vscode-blue" />
              <span>{location.pathname === '/' ? 'Dashboard.tsx' : location.pathname.substring(1).replace(/\//g, '.') + '.tsx'}</span>
              <X size={12} className="ml-4 opacity-40 hover:opacity-100 hover:bg-white/5 rounded" aria-label="Cerrar pestaña" />
            </div>
          </div>

          <div className="flex-1 overflow-auto relative z-10 scroll-smooth">
            <Outlet />
          </div>

          {/* Bottom Panel (Integrated Terminal) */}
          <div className="h-[200px] border-t border-white/5 bg-vscode-bg flex flex-col overflow-hidden z-20">
            <div className="h-9 border-b border-white/5 flex items-center px-4 gap-6 select-none">
              <div className="flex items-center gap-4 h-full border-b-2 border-vscode-blue">
                <span className="text-[10px] font-bold text-white tracking-widest uppercase">Terminal</span>
              </div>
              <span className="text-[10px] font-bold opacity-40 hover:opacity-100 transition-all cursor-pointer uppercase tracking-widest">Problemas</span>
              <span className="text-[10px] font-bold opacity-40 hover:opacity-100 transition-all cursor-pointer uppercase tracking-widest">Salida</span>
              <span className="text-[10px] font-bold opacity-40 hover:opacity-100 transition-all cursor-pointer uppercase tracking-widest">Consola de Depuración</span>
              <div className="ml-auto flex items-center gap-3 opacity-40">
                <button aria-label="Minimizar panel" className="hover:text-white transition-colors"><ChevronLeft size={14} className="-rotate-90" /></button>
                <X size={14} className="hover:text-white transition-colors cursor-pointer" aria-label="Cerrar panel" />
              </div>
            </div>
            <div className="flex-1 p-4 font-mono text-[11px] leading-relaxed overflow-y-auto scrollbar-hide">
              <div className="flex gap-2">
                <span className="text-vscode-blue font-bold">cohorte5@scrumhub-ai:~$</span>
                <span className="text-white opacity-80 animate-pulse-slow">AI Agent initialized. Scanning project dependencies...</span>
              </div>
              <div className="text-accent-green mt-1">✓ Connected to Prisma & PostgreSQL (5ms)</div>
              <div className="text-accent-purple mt-1">✓ AI Engine (gpt-4o-mini) warmed up and ready</div>
              <div className="text-vscode-text/30 mt-2 italic">Esperando comandos del usuario en el editor central...</div>
            </div>
          </div>
        </main>

        {/* AI Quick Access Bubble (The "Copilot" badge) */}
        {!isRightSidebarOpen && (
          <MagneticButton 
            onClick={() => setIsRightSidebarOpen(true)}
            className="absolute right-8 bottom-8 z-40 flex items-center gap-3 px-6 py-4 bg-linear-to-r from-vscode-blue to-accent-purple text-white rounded-2xl font-bold shadow-2xl hover:translate-y-[-4px] active:scale-95 transition-all group"
          >
            <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
            <span>Consultar Copilot</span>
            <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-[10px]">
              ⌘ K
            </div>
          </MagneticButton>
        )}

        {/* Right Sidebar (AI Copilot Panel) */}
        <aside 
          className={cn(
            "bg-vscode-sidebar border-l border-white/5 flex flex-col transition-all duration-500 z-30 shadow-2xl",
            isRightSidebarOpen ? "w-96" : "w-0 translate-x-full overflow-hidden"
          )}
        >
          <div className="flex flex-col h-full p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex bg-white/5 p-1 rounded-xl gap-1">
                <button 
                  onClick={() => setRightPanelTab('ai')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all",
                    rightPanelTab === 'ai' ? "bg-vscode-active text-white shadow-lg" : "text-vscode-text hover:text-white"
                  )}
                >
                  <Sparkles size={14} />
                  Copilot
                </button>
                <button 
                  onClick={() => setRightPanelTab('activity')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all",
                    rightPanelTab === 'activity' ? "bg-vscode-active text-white shadow-lg" : "text-vscode-text hover:text-white"
                  )}
                >
                  <Activity size={14} />
                  Actividad
                </button>
              </div>
              <button 
                onClick={() => setIsRightSidebarOpen(false)}
                className="p-1.5 hover:bg-white/5 rounded-lg opacity-40 hover:opacity-100 transition-all"
                aria-label="Cerrar panel"
              >
                <X size={20} />
              </button>
            </div>

            {rightPanelTab === 'ai' ? (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 space-y-6 overflow-y-auto mb-6 pr-2 custom-scrollbar">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 shadow-2xl border border-white/10">
                      <img src="/assets/avatar.png" alt="AI Avatar" className="w-full h-full object-cover" />
                    </div>
                    <div className="bg-vscode-bg border border-white/10 rounded-2xl p-4 text-[13px] leading-relaxed text-vscode-text-bright shadow-lg">
                      ¡Hola! Soy tu asistente inteligente. He analizado el proyecto y detecté que el **Sprint 4** tiene una carga de trabajo inusualmente alta. 
                      <br /><br />
                      ¿En qué puedo ayudarte hoy?
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-vscode-blue/20 to-accent-purple/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-all" />
                    <textarea 
                      placeholder="Escribe tu duda o comando (ej: /fix /explain)..."
                      className="relative w-full bg-vscode-bg border border-white/10 rounded-2xl p-4 text-sm resize-none focus:border-vscode-blue/50 transition-all outline-none min-h-[120px] shadow-inner"
                    />
                    <button className="absolute bottom-4 right-4 p-2 bg-linear-to-tr from-vscode-blue to-accent-purple text-white rounded-xl shadow-lg shadow-vscode-blue/20 hover:scale-105 active:scale-95 transition-all">
                      <Zap size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0">
                <ActivityFeed projectId={projectMatch?.params.projectId} />
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* VS Code Style Status Bar */}
      <footer className="h-6 bg-vscode-blue flex items-center justify-between px-3 text-[10px] font-bold text-white z-50 select-none">
        <div className="flex items-center h-full">
          <div className="flex items-center gap-1.5 px-3 hover:bg-white/10 transition-colors h-full cursor-pointer">
            <Rocket size={12} />
            <span>Remoto: cohorte5@antigravity</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 hover:bg-white/10 transition-colors h-full cursor-pointer border-l border-white/10">
            <GitBranch size={12} />
            <span>main*</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 hover:bg-white/10 transition-colors h-full cursor-pointer">
            <HistoryIcon size={12} />
            <span>0 ↓ 1 ↑</span>
          </div>
        </div>
        
        <div className="flex items-center h-full">
          <div className="flex items-center gap-1.5 px-3 h-full cursor-pointer">
            <ThemeToggle />
          </div>
          <div className="flex items-center gap-1.5 px-3 hover:bg-white/10 transition-colors h-full cursor-pointer">
            <span>Spaces: 2</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 hover:bg-white/10 transition-colors h-full cursor-pointer">
            <span>UTF-8</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 hover:bg-white/10 transition-colors h-full cursor-pointer bg-accent-green/80">
            <Bell size={12} />
            <span>0</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 hover:bg-white/10 transition-colors h-full cursor-pointer bg-white/10">
            <Sparkles size={12} />
            <span>AI READY</span>
          </div>
        </div>
      </footer>

      {import.meta.env.MODE === 'development' && <TanStackRouterDevtools />}
    </div>
  );
};
