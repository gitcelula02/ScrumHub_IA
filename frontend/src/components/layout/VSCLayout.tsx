import { useState, useEffect, useRef } from 'react';
import {
  LayoutGrid, Layers, Kanban, MessageSquare,
  Settings, Play, FileCode, Plus, User, X, ChevronRight
} from 'lucide-react';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { ChatPanel } from '../ai/ChatPanel';
import { projectService } from '../../services/projectService';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Project } from '../../types/index';
import type { LogEntry } from '../../utils/logger';
import { systemLog } from '../../utils/logger';

export const VSCLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showChat, setShowChat] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [creating, setCreating] = useState(false);

  // Terminal Logs State
  const [logs, setLogs] = useState<LogEntry[]>([{
    id: 'init',
    timestamp: new Date(),
    message: 'SCRUMHUB V1.0.0 Neural Core connected.',
    source: 'system',
    type: 'success'
  }]);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleLog = (e: CustomEvent<LogEntry>) => {
      setLogs(prev => [...prev, e.detail]);
    };
    window.addEventListener('scrumhub:log' as any, handleLog);
    return () => window.removeEventListener('scrumhub:log' as any, handleLog);
  }, []);

  // Auto-scroll to bottom of terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  // Use React Query to cache project list
  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: () => projectService.list(),
    staleTime: 30_000,
  });

  // Derive active project from URL
  const pathParts = location.pathname.split('/');
  const currentProjectId = pathParts[2] || '';
  const activeProject = projects.find(p => p._id === currentProjectId) || projects[0];

  // Active section from URL (last segment)
  const activeSection = pathParts[pathParts.length - 1];

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim() || creating) return;
    setCreating(true);
    try {
      const newProject = await projectService.create({ name: newProjectName });
      systemLog(`Project "${newProject.name}" created successfully.`, 'system', 'success');
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      setNewProjectName('');
      setIsCreating(false);
      // Navigate to the new project's board
      navigate({ to: '/projects/$projectId/sprints', params: { projectId: newProject._id } });
    } catch (err) {
      console.error('Failed to create project:', err);
    } finally {
      setCreating(false);
    }
  };

  // Tabs that appear in the editor tab bar — depend on active project
  const viewTabs = activeProject
    ? [
        { label: 'Board', icon: Kanban, section: 'sprints', path: `/projects/${activeProject._id}/sprints` },
        { label: 'Backlog', icon: FileCode, section: 'backlog', path: `/projects/${activeProject._id}/backlog` },
        { label: 'Epics', icon: Layers, section: 'epics', path: `/projects/${activeProject._id}/epics` },
        { label: 'AI Chat', icon: MessageSquare, section: 'ai-chat', path: `/projects/${activeProject._id}/ai-chat` },
      ]
    : [{ label: 'Dashboard', icon: LayoutGrid, section: 'dashboard', path: '/dashboard' }];

  // Activity bar icons
  const activityItems = [
    { icon: LayoutGrid, label: 'Dashboard', path: '/dashboard', section: 'dashboard' },
    { icon: Kanban, label: 'Board', path: activeProject ? `/projects/${activeProject._id}/sprints` : '/dashboard', section: 'sprints' },
    { icon: Layers, label: 'Epics', path: activeProject ? `/projects/${activeProject._id}/epics` : '/dashboard', section: 'epics' },
    { icon: FileCode, label: 'Backlog', path: activeProject ? `/projects/${activeProject._id}/backlog` : '/dashboard', section: 'backlog' },
  ];

  return (
    <div className={`vsc-layout-grid ${showChat ? 'grid-cols-[48px_260px_1fr_340px]' : 'grid-cols-[48px_260px_1fr]'}`}
      style={{ display: 'grid', height: '100vh' }}>

      {/* ── Activity Bar ── */}
      <aside className="bg-activity-bar flex flex-col items-center py-4 gap-6 z-20">
        <div className="flex flex-col gap-4 flex-1">
          {activityItems.map((item) => {
            const isActive = location.pathname.includes(item.section) ||
              (item.path === '/dashboard' && location.pathname === '/dashboard');
            return (
              <Link
                key={item.label}
                to={item.path as string}
                className={`p-2 cursor-pointer transition-all duration-150 ${
                  isActive
                    ? 'text-white border-l-2 border-accent'
                    : 'text-text-main/50 hover:text-text-main'
                }`}
                title={item.label}
              >
                <item.icon size={24} strokeWidth={1.5} />
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 items-center pb-2">
          {/* AI Chat toggle button */}
          <button
            onClick={() => setShowChat(v => !v)}
            className={`p-2 cursor-pointer transition-all duration-150 ${
              showChat ? 'text-accent border-l-2 border-accent' : 'text-text-main/50 hover:text-accent'
            }`}
            title="AI Assistant"
          >
            <MessageSquare size={24} strokeWidth={1.5} />
          </button>
          <Link to="/settings" className="text-text-main/50 hover:text-text-main cursor-pointer p-2" title="Settings">
            <Settings size={24} strokeWidth={1.5} />
          </Link>
          <Link to="/profile" className="text-text-main/50 hover:text-text-main cursor-pointer p-2" title="Profile">
            <User size={24} strokeWidth={1.5} />
          </Link>
        </div>
      </aside>

      {/* ── Side Bar / Explorer ── */}
      <aside className="bg-side-bar border-r border-border flex flex-col z-10 overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-text-main/60">
          <span>Explorer: Projects</span>
          <Plus
            size={14}
            className={`cursor-pointer hover:text-text-bright transition-transform ${isCreating ? 'rotate-45 text-accent' : ''}`}
            onClick={() => setIsCreating(!isCreating)}
          />
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="px-2 py-1 space-y-1">

            {/* Create form */}
            {isCreating && (
              <form onSubmit={handleCreateProject} className="px-2 py-2 mb-2 bg-activity-bar/20 rounded border border-accent/20">
                <input
                  autoFocus
                  type="text"
                  placeholder="Project Name..."
                  className="w-full bg-editor-bg border border-border text-xs px-2 py-1.5 focus:border-accent outline-none text-white rounded mb-2"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  disabled={creating}
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={creating || !newProjectName.trim()}
                    className="vsc-button flex-1 py-1 text-[10px] uppercase font-bold disabled:opacity-50"
                  >
                    {creating ? 'Creating...' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsCreating(false); setNewProjectName(''); }}
                    className="vsc-button-secondary flex-1 py-1 text-[10px] uppercase font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Project list */}
            {isLoading ? (
              <div className="px-4 py-2 text-xs text-text-main/30 animate-pulse">Scanning projects...</div>
            ) : projects.length === 0 && !isCreating ? (
              <div className="px-4 py-6 text-center">
                <div className="text-[10px] text-text-main/30 uppercase font-bold mb-4">No deployments found</div>
                <button
                  onClick={() => setIsCreating(true)}
                  className="vsc-button w-full py-2 text-[10px] uppercase font-black tracking-widest"
                >
                  New_Project
                </button>
              </div>
            ) : (
              projects.map((p) => (
                <Link
                  key={p._id}
                  to="/projects/$projectId/sprints"
                  params={{ projectId: p._id }}
                  className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded cursor-pointer transition-colors group ${
                    currentProjectId === p._id ? 'bg-accent/10 text-accent' : 'text-text-main hover:bg-activity-bar/40'
                  }`}
                >
                  <ChevronRight
                    size={12}
                    className={`transition-opacity ${currentProjectId === p._id ? 'opacity-100 text-accent' : 'opacity-0 group-hover:opacity-100'}`}
                  />
                  <Play size={10} className="opacity-0 group-hover:opacity-60 shrink-0" />
                  <span className="truncate">{p.name}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* ── Main Editor Area ── */}
      <main className="flex flex-col bg-editor-bg overflow-hidden relative">

        {/* Tab bar — dynamic, reflects route */}
        <div className="flex bg-activity-bar/50 overflow-x-auto border-b border-border shrink-0" style={{ scrollbarWidth: 'none' }}>
          {viewTabs.map((tab) => {
            const isTabActive = activeSection === tab.section ||
              (tab.section === 'dashboard' && location.pathname === '/dashboard');
            return (
              <Link
                key={tab.label}
                to={tab.path as string}
                className={`flex items-center gap-2 px-4 py-2 text-xs border-r border-border whitespace-nowrap transition-colors shrink-0 ${
                  isTabActive
                    ? 'bg-editor-bg text-white border-t-2 border-t-accent'
                    : 'text-text-main/50 hover:text-text-main hover:bg-editor-bg/50'
                }`}
              >
                <tab.icon size={13} className={isTabActive ? 'text-accent' : ''} />
                {tab.label}
                {isTabActive && (
                  <span className="ml-1 w-1.5 h-1.5 rounded-full bg-accent/60 inline-block" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {children}
        </div>

        {/* Bottom Panel (VS Code style) */}
        <div className="h-[200px] bg-[#1e1e1e] flex flex-col shrink-0 border-t border-border">
          {/* Panel Tabs */}
          <div className="flex items-center px-4 h-9 bg-[#1e1e1e]">
            <div className="flex gap-6 text-[11px] uppercase tracking-wider text-text-main/60 font-medium">
              <span className="cursor-pointer hover:text-white transition-colors">Problemas</span>
              <span className="cursor-pointer hover:text-white transition-colors">Salida</span>
              <span className="cursor-pointer text-white border-b border-accent pb-[8px] relative top-[4px]">Terminal</span>
              <span className="cursor-pointer hover:text-white transition-colors">Puertos</span>
              <span className="cursor-pointer hover:text-white transition-colors">Consola de depuración</span>
            </div>
            <div className="ml-auto flex items-center gap-3 text-text-main/60">
              <X size={14} className="cursor-pointer hover:text-white transition-colors" />
            </div>
          </div>
          {/* Terminal Content */}
          <div ref={terminalRef} className="flex-1 px-4 py-2 overflow-auto font-mono text-[13px] text-[#cccccc] bg-[#1e1e1e] custom-scrollbar">
            {logs.map((log) => (
              <div key={log.id} className="mt-1 flex items-start gap-2">
                <span className="text-text-main/40 shrink-0 select-none">
                  [{log.timestamp.toLocaleTimeString([], { hour12: false })}]
                </span>
                <span className={`font-bold shrink-0 ${
                  log.source === 'kanban' ? 'text-[#C586C0]' :
                  log.source === 'ai' ? 'text-[#569CD6]' :
                  log.source === 'auth' ? 'text-[#DCDCAA]' :
                  'text-[#35CD4B]'
                }`}>
                  {log.source}@scrumhub
                </span>
                <span className="text-[#cccccc] shrink-0">:</span>
                <span className="text-[#569CD6] shrink-0">~</span>
                <span className="text-[#cccccc] shrink-0">$</span>
                <span className={`ml-1 ${
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'warning' ? 'text-yellow-400' :
                  log.type === 'success' ? 'text-green-400' :
                  'text-[#cccccc]'
                }`}>
                  {log.message}
                </span>
              </div>
            ))}
            <div className="mt-2 flex items-center">
              <span className="text-[#35CD4B] font-bold">user@scrumhub</span>
              <span className="text-[#cccccc]">:</span>
              <span className="text-[#569CD6]">~</span>
              <span className="text-[#cccccc]">$ </span>
              <span className="w-2 h-4 bg-[#cccccc] animate-pulse ml-1"></span>
            </div>
          </div>
        </div>

        {/* Status bar */}
        <footer className="h-6 bg-status-bar flex items-center px-3 justify-between text-[11px] text-white select-none shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 hover:bg-white/10 px-2 h-full cursor-pointer">
              <LayoutGrid size={12} />
              <span>{activeProject?.name || 'No Project'}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowChat(v => !v)}
              className={`hover:bg-white/10 px-2 h-full flex items-center gap-1 cursor-pointer ${showChat ? 'text-accent' : ''}`}
            >
              <MessageSquare size={11} />
              <span>{showChat ? 'AI: Open' : 'AI Ready'}</span>
            </button>
            <span>UTF-8</span>
          </div>
        </footer>
      </main>

      {/* ── AI Chat Panel ── */}
      {showChat && (
        <div className="flex flex-col bg-side-bar border-l border-border overflow-hidden">
          <div className="px-4 py-2 flex items-center justify-between border-b border-border bg-activity-bar/30 shrink-0">
            <div className="flex items-center gap-2 text-xs font-bold text-accent uppercase tracking-widest">
              <MessageSquare size={13} />
              Scrum Assistant
            </div>
            <button onClick={() => setShowChat(false)} className="text-text-main/40 hover:text-text-main">
              <X size={14} />
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatPanel
              projectId={activeProject?._id}
              onClose={() => setShowChat(false)}
              isFullPage={true}
            />
          </div>
        </div>
      )}
    </div>
  );
};
