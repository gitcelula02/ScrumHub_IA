import { createFileRoute } from '@tanstack/react-router';
import { KanbanBoard } from '../../components/kanban/KanbanBoard';
import { GitBranch, Terminal, Play, Cpu, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { systemLog } from '../../utils/logger';

export const Route = createFileRoute('/projects/$projectId/sprints')({
  component: ProjectBoardView,
});

function ProjectBoardView() {
  const { projectId } = Route.useParams();
  const [deploying, setDeploying] = useState(false);

  const handleViewLogs = () => {
    systemLog('Fetching sprint telemetry data...', 'system', 'info');
    systemLog(`Active sprint tasks: 12 | Completed: 4 | Blocked: 0`, 'system', 'success');
  };

  const handleDeploy = () => {
    if (deploying) return;
    setDeploying(true);
    systemLog('Initiating sprint deployment sequence...', 'system', 'warning');
    setTimeout(() => {
      systemLog('Building artifacts and bundling assets...', 'system', 'info');
    }, 1000);
    setTimeout(() => {
      systemLog('Deployment successful. Version upgraded to v0.2.0-beta.', 'system', 'success');
      setDeploying(false);
    }, 3000);
  };

  return (
    <div className="flex flex-col h-full bg-vscode-bg font-mono animate-in fade-in duration-500 overflow-hidden">
      <header className="h-14 px-6 border-b border-white/5 flex items-center justify-between bg-activity-bar/30">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-accent/10 rounded">
            <GitBranch size={16} className="text-accent" />
          </div>
          <div>
            <h2 className="text-[12px] font-black text-white/90 tracking-tighter uppercase leading-none">
              Active Sprint: Alpha-01
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[8px] font-bold text-green-400 bg-green-400/10 px-1 rounded uppercase tracking-widest">Running</span>
              <span className="text-[8px] text-text-main/30 font-bold uppercase tracking-widest">Branch: sprint-main</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={handleViewLogs} className="vsc-button px-4 py-1.5 flex items-center gap-2">
            <Terminal size={12} />
            VIEW_LOGS
          </button>
          <button 
            onClick={handleDeploy}
            disabled={deploying}
            className="vsc-button px-4 py-1.5 bg-accent/20 border-accent/30 text-white flex items-center gap-2 hover:bg-accent/30 disabled:opacity-50"
          >
            {deploying ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
            {deploying ? 'DEPLOYING...' : 'DEPLOY_SPRINT'}
          </button>
        </div>
      </header>

      <div className="flex-1 p-6 flex flex-col min-h-0">
        <KanbanBoard projectId={projectId} />
      </div>

      <footer className="h-8 bg-activity-bar/50 border-t border-white/5 flex items-center px-6 justify-between text-[9px] font-bold text-text-main/30">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Cpu size={10} /> ENGINE: ACTIVE</span>
          <span className="flex items-center gap-1 text-accent">AI_ASSISTANT: LISTENING</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-accent-purple tracking-widest uppercase">ScrumHub AI v0.1.0-alpha</span>
        </div>
      </footer>
    </div>
  );
}
