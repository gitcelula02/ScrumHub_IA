import { createFileRoute, useParams } from '@tanstack/react-router';
import { ProjectBoardView } from '@/views/ProjectBoardView';

const ProjectBoardRoute = () => {
  const { projectId } = useParams({ from: '/projects/$projectId/' });
  return <ProjectBoardView projectId={projectId} />;
};

export const Route = createFileRoute('/projects/$projectId/')({
  component: ProjectBoardRoute,
});
