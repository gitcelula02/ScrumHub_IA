import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { VSCLayout } from '../components/layout/VSCLayout';
import { KanbanBoard } from '../components/kanban/KanbanBoard';
import { Kanban, Plus, Cpu, GitBranch } from 'lucide-react';
import { projectService } from '../services/projectService';
import { useQuery } from '@tanstack/react-query';
import type { Project } from '../types/index';

export const Route = createFileRoute('/dashboard')({
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: () => projectService.list(),
    staleTime: 30_000,
  });

  const activeProject = projects[0];

  const handleCreateProject = () => {
    // Trigger the create form in the sidebar by navigating and letting VSCLayout handle it
    const name = prompt('Project Name:');
    if (!name) return;
    projectService.create({ name }).then((p) => {
      navigate({ to: '/projects/$projectId/sprints', params: { projectId: p._id } });
    }).catch(() => alert('Failed to create project'));
  };

  if (isLoading) {
    return (
      <VSCLayout>
        <div className="flex-1 flex items-center justify-center h-full">
          <div className="animate-pulse text-text-main/40 font-mono text-sm">Synchronizing workspace...</div>
        </div>
      </VSCLayout>
    );
  }

  return (
    <VSCLayout>
      <div className="h-full flex flex-col animate-in fade-in duration-500">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-activity-bar/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/10 rounded">
              {activeProject ? <GitBranch size={16} className="text-accent" /> : <Kanban size={16} className="text-accent" />}
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tighter uppercase">
                {activeProject ? activeProject.name : 'No Projects Found'}
              </h1>
              <p className="text-[10px] text-text-main/40 font-mono mt-0.5">
                {activeProject ? (activeProject.description || 'Active workspace') : 'Create a project to start'}
              </p>
            </div>
          </div>

          <button
            onClick={handleCreateProject}
            className="vsc-button px-4 py-2 flex items-center gap-2 text-xs"
          >
            <Plus size={14} />
            {activeProject ? 'New Project' : 'Get Started'}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {activeProject ? (
            <div className="p-6 h-full flex flex-col">
              <KanbanBoard projectId={activeProject._id} />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center h-full">
              <div className="text-center space-y-6 py-20">
                <div className="p-6 bg-accent/5 border border-accent/10 rounded-xl inline-block">
                  <Kanban size={48} className="mx-auto text-accent/30" strokeWidth={1} />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg mb-2">Initialize your first project</h2>
                  <p className="text-text-main/40 text-sm font-mono">Activate the AI workspace by creating a project</p>
                </div>
                <button
                  onClick={handleCreateProject}
                  className="vsc-button mx-auto px-8 py-3 flex items-center gap-2 text-sm font-bold"
                >
                  <Cpu size={16} />
                  Create New Project
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </VSCLayout>
  );
}
