import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { LayoutDashboard, Clock, Rocket } from 'lucide-react';

export const Route = createFileRoute('/backlog')({
  component: () => <Backlog />,
});

const Backlog = () => {
  const navigate = useNavigate();

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getProjects(),
  });

  const firstProject = projects?.[0];
  const projectId = firstProject?.id;

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProjectDetails(projectId!),
    enabled: !!projectId,
  });

  if (!projectId) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-4">
        <p className="text-vscode-text opacity-50">No hay proyectos. Crea uno primero.</p>
        <button
          onClick={() => navigate({ to: '/' })}
          className="bg-vscode-blue text-white px-4 py-2 rounded text-sm"
        >
          Ir al inicio
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <LayoutDashboard className="text-vscode-blue" size={20} />
          Backlog: {project?.name || 'Cargando...'}
        </h2>
      </div>

      <div className="flex-1 overflow-auto space-y-4">
        {project?.epics?.map((epic) => (
          <div key={epic.id}>
            <div className="flex items-center gap-2 mb-2 mt-4 first:mt-0">
              <Rocket size={16} className="text-vscode-blue" />
              <h3 className="font-bold text-sm">{epic.name}</h3>
              <span className="text-[10px] opacity-40">{epic.tasks.length} tareas</span>
            </div>
            {epic.tasks.map((task) => (
              <div key={task.id} className="border-l-2 border-vscode-blue bg-vscode-sidebar bg-opacity-30 p-4 rounded-r-lg mb-2 ml-4">
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-semibold text-vscode-text-bright">{task.title}</h4>
                  <span className="text-[10px] bg-vscode-bg px-2 py-0.5 rounded border border-vscode-border opacity-60">{task.status}</span>
                </div>
                <p className="text-xs opacity-60 mt-2">{task.description || 'Sin descripción.'}</p>
                <div className="flex gap-3 mt-3">
                  <div className="flex items-center gap-1 text-[10px] opacity-40">
                    <Clock size={12} /> {epic.name}
                  </div>
                </div>
              </div>
            ))}
            {epic.tasks.length === 0 && (
              <div className="ml-4 p-4 text-center text-xs opacity-40 italic border-l-2 border-dashed border-vscode-border">
                No hay tareas en esta épica.
              </div>
            )}
          </div>
        ))}
        {(!project?.epics || project.epics.length === 0) && (
          <div className="text-center py-20 text-vscode-text opacity-40 italic">
            El backlog está vacío. Crea épicas y tareas desde el proyecto.
          </div>
        )}
      </div>
    </div>
  );
};
