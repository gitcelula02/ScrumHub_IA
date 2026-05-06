import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { Rocket, Clock, Box, ChevronRight, Terminal, Files, Code, Zap } from 'lucide-react';
import { cn } from '@/utils/cn';

export const Route = createFileRoute('/projects/$projectId/backlog')({
  component: () => <ProjectBacklog />,
});

const ProjectBacklog = () => {
  const { projectId } = Route.useParams();

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProjectDetails(projectId),
  });

  if (isLoading) return <div className="p-10 font-mono text-[10px] opacity-40 animate-pulse">READING BACKLOG_V1.DAT...</div>;

  return (
    <div className="flex flex-col h-full bg-vscode-bg font-mono animate-fade-in">
      <header className="h-12 px-6 border-b border-white/5 flex items-center justify-between bg-vscode-activity-bar/20 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Files size={14} className="text-vscode-blue" />
          <h2 className="text-[11px] font-black text-white/80 tracking-widest uppercase">
            Project_Backlog_{projectId.substring(0,6)}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[9px] opacity-40 flex items-center gap-1"><Terminal size={10} /> READ_ONLY</span>
          <span className="text-[9px] opacity-40 flex items-center gap-1"><Code size={10} /> JSON_FORMAT</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        {project?.epics?.map((epic) => (
          <div key={epic.id} className="group">
            <div className="flex items-center gap-3 mb-4 px-2 border-l-2 border-vscode-blue/30 group-hover:border-vscode-blue transition-all">
              <Rocket size={16} className="text-vscode-blue opacity-50" />
              <h3 className="font-black text-[11px] text-white/90 tracking-tighter uppercase">{epic.name}</h3>
              <div className="h-px flex-1 bg-white/5" />
              <span className="text-[9px] font-bold opacity-30 tracking-widest">ENUM: {epic.tasks.length}</span>
            </div>

            <div className="space-y-1 ml-4">
              {epic.tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-4 py-2 px-4 rounded hover:bg-vscode-hover/30 transition-all border border-transparent hover:border-white/5 group/item">
                  <div className="flex items-center gap-3 shrink-0">
                    <ChevronRight size={12} className="opacity-20 group-hover/item:opacity-100 transition-all" />
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      task.status === 'done' ? "bg-accent-green" : task.status === 'in-progress' ? "bg-vscode-blue" : "bg-white/10"
                    )} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-bold text-vscode-text-bright truncate">{task.title}</span>
                      <span className="text-[8px] font-black text-vscode-blue/40 uppercase tracking-widest">ID:{task.id.substring(0,4)}</span>
                    </div>
                    <p className="text-[10px] text-vscode-text/30 truncate mt-0.5">{task.description || 'NO_DESCRIPTION_PROVIDED'}</p>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 text-[9px] font-bold tracking-widest opacity-20 group-hover/item:opacity-100 transition-all">
                    <div className="flex items-center gap-2">
                      <Clock size={10} />
                      <span>{task.status.toUpperCase()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap size={10} />
                      <span>PRIORITY:MID</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {epic.tasks.length === 0 && (
                <div className="py-4 px-8 text-[10px] opacity-20 italic font-medium uppercase tracking-widest border-l border-dashed border-white/5 ml-4">
                  Empty_Sequence
                </div>
              )}
            </div>
          </div>
        ))}

        {(!project?.epics || project.epics.length === 0) && (
          <div className="flex flex-col items-center justify-center py-32 opacity-20 text-center space-y-4">
            <Box size={48} strokeWidth={1} />
            <div className="text-[10px] font-black tracking-widest uppercase">No data clusters found in this volume.</div>
          </div>
        )}
      </div>

      <footer className="h-8 bg-vscode-activity-bar border-t border-white/5 flex items-center px-6 text-[9px] font-bold text-vscode-text/40 justify-between select-none">
        <div className="flex items-center gap-4">
          <span>LINE: {allTasksCount(project)}</span>
          <span>CH: {JSON.stringify(project).length}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-vscode-blue">UTF-8</span>
          <span className="text-accent-green">SCHEMA: STABLE</span>
        </div>
      </footer>
    </div>
  );
};

const allTasksCount = (project: any) => {
  return project?.epics?.reduce((acc: number, epic: any) => acc + epic.tasks.length, 0) || 0;
};
