import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { Zap, Play, Terminal, Cpu, GitBranch, LayoutPanelLeft, Box, CheckCircle2, Clock } from 'lucide-react';

export const Route = createFileRoute('/projects/$projectId/sprints')({
  component: () => <ProjectSprints />,
});

const ProjectSprints = () => {
  const { projectId } = Route.useParams();

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProjectDetails(projectId),
  });

  if (isLoading) return <div className="p-10 font-mono text-[10px] opacity-40 animate-pulse">SYNCHRONIZING SPRINT_STATE...</div>;

  const activeSprint = project?.sprints?.find((s) => s.status === 'active');

  const columns = [
    { id: 'todo', title: 'BACKLOG', icon: Box, color: 'text-vscode-text/40' },
    { id: 'in-progress', title: 'EXECUTION', icon: Zap, color: 'text-vscode-blue' },
    { id: 'done', title: 'VERIFIED', icon: CheckCircle2, color: 'text-accent-green' },
  ];

  const allTasks = project?.epics?.flatMap((epic) =>
    epic.tasks.map((task) => ({ ...task, epicName: epic.name }))
  ) || [];

  return (
    <div className="flex flex-col h-full bg-vscode-bg font-mono animate-fade-in overflow-hidden">
      <header className="h-14 px-6 border-b border-white/5 flex items-center justify-between bg-vscode-activity-bar/30">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-vscode-blue/10 rounded">
            <GitBranch size={16} className="text-vscode-blue" />
          </div>
          <div>
            <h2 className="text-[12px] font-black text-white/90 tracking-tighter uppercase leading-none">
              {activeSprint?.name || 'NO_ACTIVE_SPRINT'}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[8px] font-bold text-accent-green bg-accent-green/10 px-1 rounded uppercase tracking-widest">Running</span>
              <span className="text-[8px] text-vscode-text/30 font-bold uppercase tracking-widest">Branch: sprint-main</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded text-[10px] font-bold text-vscode-text hover:text-white transition-all">
            <Terminal size={12} />
            VIEW_LOGS
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 bg-linear-to-r from-vscode-blue to-accent-purple text-white rounded text-[10px] font-black shadow-lg shadow-vscode-blue/20 hover:translate-y-[-2px] transition-all">
            <Play size={12} />
            DEPLOY_SPRINT
          </button>
        </div>
      </header>

      <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
        {columns.map((col) => {
          const columnTasks = allTasks.filter((t: any) => t.status === col.id);
          return (
            <div key={col.id} className="flex flex-col bg-vscode-sidebar/20 border border-white/5 rounded-lg overflow-hidden group">
              <div className="p-3 bg-vscode-activity-bar/40 border-b border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <col.icon size={12} className={col.color} />
                  <span className="text-[10px] font-black tracking-[0.2em] text-white/40 uppercase">{col.title}</span>
                </div>
                <span className="text-[9px] font-bold opacity-30">[{columnTasks.length}]</span>
              </div>
              
              <div className="flex-1 p-3 space-y-2 overflow-y-auto custom-scrollbar">
                {columnTasks.map((task: any) => (
                  <div key={task.id} className="p-3 bg-vscode-bg/40 border border-white/5 rounded hover:border-vscode-blue/30 transition-all cursor-default group/item">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[8px] font-black text-vscode-blue/40 uppercase tracking-tighter">
                        {task.epicName}
                      </span>
                      <Clock size={10} className="opacity-0 group-hover/item:opacity-20" />
                    </div>
                    <h4 className="text-[11px] font-bold text-vscode-text-bright leading-tight mb-2">{task.title}</h4>
                    <div className="flex items-center justify-between">
                      <div className="w-4 h-4 rounded bg-white/5 flex items-center justify-center text-[7px] font-black opacity-30">US</div>
                      <div className="text-[7px] font-bold opacity-20 uppercase tracking-widest">TASK_ID:{task.id.substring(0,4)}</div>
                    </div>
                  </div>
                ))}
                
                {columnTasks.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-white/5 rounded-lg opacity-10 space-y-2">
                    <LayoutPanelLeft size={24} strokeWidth={1} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.3em]">Drop_Here</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <footer className="h-8 bg-vscode-activity-bar/50 border-t border-white/5 flex items-center px-6 justify-between text-[9px] font-bold text-vscode-text/30">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Cpu size={10} /> ENGINE: ACTIVE</span>
          <span className="flex items-center gap-1"><GitBranch size={10} /> HEAD: MAIN</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-accent-purple">VS_CODE_INTEGRATION: ENABLED</span>
        </div>
      </footer>
    </div>
  );
};
