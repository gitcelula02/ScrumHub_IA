import { createRootRoute, redirect, Outlet, useLocation } from '@tanstack/react-router';
import { Layout } from '@/components/Layout';

const isAuthenticated = () => {
  if (typeof window !== 'undefined') {
    return !!localStorage.getItem('token');
  }
  return false;
};

const RootComponent = () => {
  const location = useLocation();
  const isPublic = ['/login', '/register'].includes(location.pathname);
  
  if (isPublic) {
    return (
      <div className="bg-vscode-bg text-vscode-text min-h-screen font-sans">
        <Outlet />
      </div>
    );
  }
  
  return <Layout />;
};

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    const publicRoutes = ['/login', '/register'];
    if (!isAuthenticated() && !publicRoutes.includes(location.pathname)) {
      throw redirect({ to: '/login' });
    }
  },
  component: RootComponent,
});
