import { Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { Plus, Rocket, Sparkles, ChevronRight, Terminal, Cpu } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';

export const DashboardView = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', slug: '', generateAI: true });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getProjects(),
  });

  const mutation = useMutation({
    mutationFn: (data: typeof newProject) => projectService.createProject(data),
    onSuccess: (newProject) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowModal(false);
      setNewProject({ name: '', description: '', slug: '', generateAI: true });
      navigate({ to: '/projects/$projectId', params: { projectId: newProject.id } });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(newProject);
  };

  return (
    <div className="flex flex-col h-full bg-vscode-bg font-mono animate-fade-in overflow-hidden">
      <header className="h-14 px-8 border-b border-white/5 flex items-center justify-between bg-vscode-activity-bar/30 select-none">
        <div className="flex items-center gap-3">
          <LayoutPanelLeft size={16} className="text-vscode-blue" />
          <h1 className="text-[12px] font-black tracking-widest text-white uppercase">Workspace_Explorer</h1>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-1.5 bg-vscode-blue hover:bg-vscode-blue/90 text-white rounded text-[10px] font-black shadow-lg shadow-vscode-blue/20 transition-all active:scale-95"
        >
          <Plus size={14} /> NEW_WORKSPACE
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-grid-white/[0.01]">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="space-y-2">
            <h2 className="text-[10px] font-black text-vscode-text/40 tracking-widest uppercase">Active_Workspaces</h2>
            <div className="h-px bg-white/5 w-full" />
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 bg-white/5 rounded border border-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects?.map((project) => (
                <Link 
                  key={project.id}
                  to="/projects/$projectId"
                  params={{ projectId: project.id }}
                  className="group block bg-vscode-sidebar/40 border border-white/5 p-5 rounded hover:border-vscode-blue/40 transition-all no-underline"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 shadow-2xl border border-white/10 group-hover:scale-105 transition-transform">
                        <img src="/assets/folder.png" alt="Project" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h3 className="text-[13px] font-bold text-white tracking-tight group-hover:text-vscode-blue transition-colors">
                          {project.name.toUpperCase()}
                        </h3>
                        <p className="text-[9px] text-vscode-text/30 font-bold tracking-widest mt-0.5">
                          VOL: {project.id.substring(0,8)}...
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-[11px] text-vscode-text/50 line-clamp-2 leading-relaxed mb-4">
                    {project.description || 'NO_METADATA_PROVIDED'}
                  </p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-all">
                    <span className="text-[9px] font-bold opacity-30">
                      SYNC_DATE: {new Date(project.createdAt).toISOString().split('T')[0]}
                    </span>
                    <div className="flex items-center gap-2 text-vscode-blue font-black text-[9px] tracking-widest">
                      ESTABLISH_CONNECTION <ChevronRight size={14} />
                    </div>
                  </div>
                </Link>
              ))}

              {projects?.length === 0 && (
                <div className="col-span-full py-24 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-xl space-y-6 bg-vscode-sidebar/20">
                  <div className="p-6 bg-vscode-blue/10 rounded-full text-vscode-blue animate-bounce">
                    <Rocket size={48} />
                  </div>
                  <div className="text-center space-y-2">
                    <h2 className="text-[14px] font-black text-white tracking-tighter uppercase">Initialize Your First Workspace</h2>
                    <p className="text-[11px] text-vscode-text/40 max-w-xs uppercase tracking-widest leading-loose">
                      No data clusters detected in the current environment.
                    </p>
                  </div>
                  <button 
                    onClick={() => setShowModal(true)}
                    className="px-8 py-3 bg-vscode-blue text-white rounded text-[10px] font-black shadow-xl shadow-vscode-blue/20 hover:scale-105 active:scale-95 transition-all"
                  >
                    GENERATE_WORKSPACE
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title="GENERATE_WORKSPACE.SYS"
      >
        <form onSubmit={handleSubmit} className="space-y-6 font-mono p-2">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[9px] font-black tracking-widest text-vscode-text/40 uppercase">Workspace_Name</label>
              <input 
                autoFocus
                required
                className="w-full bg-vscode-bg border border-white/10 p-3 rounded text-[12px] focus:border-vscode-blue/50 outline-none transition-all"
                placeholder="PROYECTO_ALPHA"
                value={newProject.name}
                onChange={e => setNewProject({...newProject, name: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-')})}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[9px] font-black tracking-widest text-vscode-text/40 uppercase">Environment_Context</label>
              <textarea 
                rows={4}
                className="w-full bg-vscode-bg border border-white/10 p-3 rounded text-[12px] focus:border-vscode-blue/50 outline-none transition-all resize-none"
                placeholder="Provide functional specs for AI generation..."
                value={newProject.description}
                onChange={e => setNewProject({...newProject, description: e.target.value})}
              />
            </div>

            <div className="p-4 bg-vscode-blue/5 border border-white/5 rounded flex items-center gap-4 group">
              <Sparkles size={16} className="text-vscode-blue group-hover:animate-spin" />
              <div className="flex-1">
                <p className="text-[10px] font-black text-white/80 uppercase">AI_Generation_Core</p>
                <p className="text-[8px] text-vscode-text opacity-40 uppercase tracking-widest">Auto-provision epics & tasks</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox"
                  checked={newProject.generateAI}
                  onChange={e => setNewProject({...newProject, generateAI: e.target.checked})}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-white/10 rounded-full peer peer-checked:bg-vscode-blue after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
              </label>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 py-3 text-[10px] font-black text-vscode-text/40 hover:text-white transition-colors"
            >
              ABORT
            </button>
            <button 
              disabled={mutation.isPending}
              type="submit"
              className="flex-1 py-3 bg-vscode-blue text-white rounded text-[10px] font-black shadow-lg shadow-vscode-blue/20"
            >
              {mutation.isPending ? 'PROCESSING...' : 'INITIALIZE_WORKSPACE'}
            </button>
          </div>
        </form>
      </Modal>

      <footer className="h-8 bg-vscode-activity-bar border-t border-white/5 flex items-center px-8 text-[9px] font-bold text-vscode-text/30 justify-between select-none">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Terminal size={10} /> SHELL: ACTIVE</span>
          <span className="flex items-center gap-1"><Cpu size={10} /> ENGINE: GPT-4O-MINI</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-vscode-blue">REGION: LATAM-01</span>
          <span className="text-accent-green">SCHEMA: SYNCED</span>
        </div>
      </footer>
    </div>
  );
};

const LayoutPanelLeft = ({ size, className }: { size?: number, className?: string }) => (
  <svg 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M9 3v18" />
  </svg>
);
