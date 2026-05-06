import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { Kanban, Play } from 'lucide-react';
import { cn } from '@/utils/cn';

export const Route = createFileRoute('/sprints')({
  component: () => <Sprints />,
});

const Sprints = () => {
  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getProjects(),
  });

  const projectId = projects?.[0]?.id;

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProjectDetails(projectId!),
    enabled: !!projectId,
  });

  const activeSprint = project?.sprints?.find((s) => s.status === 'active');

  const columns = [
    { id: 'todo', title: 'Por Hacer', color: 'border-vscode-border' },
    { id: 'in-progress', title: 'En Curso', color: 'border-vscode-blue' },
    { id: 'done', title: 'Terminado', color: 'border-green-500' },
  ];

  const allTasks = project?.epics?.flatMap((epic) =>
    epic.tasks.map((task) => ({ ...task, epicName: epic.name }))
  ) || [];

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Kanban className="text-vscode-blue" size={20} />
          Sprint Board: {activeSprint?.name || project?.name || 'No hay sprint activo'}
        </h2>
        {activeSprint && (
          <button className="bg-vscode-blue text-white px-3 py-1 rounded text-xs hover:bg-opacity-90 flex items-center gap-1">
            <Play size={14} /> Iniciar Sprint
          </button>
        )}
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden pb-4">
        {columns.map((col) => {
          const columnTasks = allTasks.filter((t: any) => t.status === col.id);
          return (
            <div key={col.id} className="flex flex-col bg-vscode-sidebar bg-opacity-30 rounded-lg border border-vscode-border overflow-hidden">
              <div className={cn("p-3 border-b-2 flex justify-between items-center bg-vscode-sidebar", col.color)}>
                <span className="text-xs font-bold uppercase tracking-widest opacity-60">{col.title}</span>
                <span className="text-[10px] bg-vscode-bg px-1.5 rounded opacity-40">{columnTasks.length}</span>
              </div>
              <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                {columnTasks.map((task: any) => (
                  <div key={task.id} className="bg-vscode-bg border border-vscode-border p-3 rounded-md hover:border-vscode-blue transition-all">
                    <span className="text-[10px] bg-vscode-sidebar px-1.5 py-0.5 rounded border border-vscode-border opacity-60 mb-1 block">
                      {task.epicName}
                    </span>
                    <h4 className="text-sm font-medium text-vscode-text-bright">{task.title}</h4>
                  </div>
                ))}
                {columnTasks.length === 0 && (
                  <div className="border-2 border-dashed border-vscode-border rounded-md p-6 text-center opacity-20">
                    <p className="text-[10px]">Arrastra tareas aquí</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
