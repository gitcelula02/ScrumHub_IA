import { createFileRoute, Outlet } from '@tanstack/react-router';
import { VSCLayout } from '../components/layout/VSCLayout';

export const Route = createFileRoute('/projects/$projectId')({
  component: () => (
    <VSCLayout>
      <Outlet />
    </VSCLayout>
  ),
});
