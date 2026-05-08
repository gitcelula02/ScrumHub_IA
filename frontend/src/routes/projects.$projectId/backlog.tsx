import { useState, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { taskService } from '../../services/taskService';
import { FileCode, Clock, Tag, ChevronRight, Search } from 'lucide-react';
import type { Task } from '../../types/index';

export const Route = createFileRoute('/projects/$projectId/backlog')({
  component: ProjectBacklogView,
});

function ProjectBacklogView() {
  const { projectId } = Route.useParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskService.getByProject(projectId)
      .then(setTasks)
      .finally(() => setLoading(false));
  }, [projectId]);

  return (
    <div className="flex flex-col h-full bg-vscode-bg font-mono animate-in fade-in duration-500 overflow-hidden">
      <header className="h-14 px-6 border-b border-white/5 flex items-center justify-between bg-activity-bar/30">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-accent/10 rounded">
            <FileCode size={16} className="text-accent" />
          </div>
          <h2 className="text-[12px] font-black text-white/90 tracking-tighter uppercase leading-none">
            Project Backlog
          </h2>
        </div>
        
        <div className="flex-1 max-w-md mx-10">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-main/20 group-focus-within:text-accent" size={14} />
            <input 
              type="text" 
              placeholder="SEARCH_TASKS..." 
              className="w-full bg-activity-bar/50 border border-white/5 rounded px-10 py-1.5 text-[11px] focus:outline-hidden focus:border-accent/30 transition-all"
            />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {loading ? (
          <div className="space-y-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-16 bg-activity-bar/20 animate-pulse rounded border border-white/5" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-text-main/20 space-y-4">
            <FileCode size={48} strokeWidth={1} />
            <p className="text-sm font-bold uppercase tracking-[0.2em]">Empty_Backlog</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <div 
                key={task._id} 
                className="group flex items-center gap-4 p-4 bg-activity-bar/10 border border-white/5 rounded hover:bg-activity-bar/20 hover:border-accent/20 transition-all cursor-default"
              >
                <ChevronRight size={14} className="text-text-main/20 group-hover:text-accent" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-accent-purple bg-accent-purple/10 px-1.5 rounded uppercase">Task</span>
                    <h4 className="text-[13px] font-bold text-text-bright">{task.title}</h4>
                  </div>
                  <p className="text-[11px] text-text-main/50 line-clamp-1">{task.description || 'No description provided.'}</p>
                </div>
                
                <div className="flex items-center gap-6 pr-4">
                  <div className="flex items-center gap-1.5">
                    <Tag size={12} className="text-text-main/30" />
                    <span className={`text-[10px] font-bold uppercase ${
                      task.priority === 'high' ? 'text-red-400' :
                      task.priority === 'medium' ? 'text-orange-400' : 'text-green-400'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-text-main/30" />
                    <span className="text-[10px] font-bold text-text-main/40 uppercase">
                      {task.statusId}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
