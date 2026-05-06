import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useAuth } from '@/hooks/useAuth';
import { User, Mail, Shield, LogOut } from 'lucide-react';

export const Route = createFileRoute('/profile')({
  component: () => <Profile />,
});

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="bg-vscode-sidebar border border-vscode-border rounded-xl overflow-hidden shadow-2xl">
        <div className="h-32 bg-vscode-blue opacity-20 relative">
          <div className="absolute -bottom-10 left-10 w-24 h-24 bg-vscode-sidebar border-4 border-vscode-bg rounded-full flex items-center justify-center text-vscode-blue">
            <User size={48} />
          </div>
        </div>
        <div className="pt-14 p-10 space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-vscode-text-bright">{user.fullName}</h1>
            <p className="text-sm opacity-60">Miembro de ScrumHub</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-vscode-bg rounded-lg border border-vscode-border">
              <Mail className="opacity-40" size={20} />
              <div className="flex-1">
                <p className="text-[10px] uppercase opacity-40">Email</p>
                <p className="text-sm">{user.email}</p>
              </div>
            </div>
             <div className="flex items-center gap-4 p-4 bg-vscode-bg rounded-lg border border-vscode-border">
              <Shield className="opacity-40" size={20} />
              <div className="flex-1">
                <p className="text-[10px] uppercase opacity-40">ID de Usuario</p>
                <p className="text-sm font-mono text-[10px]">{user.id}</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-vscode-border flex justify-between">
            <button
              onClick={handleLogout}
              className="text-red-400 text-sm font-semibold flex items-center gap-2 hover:bg-red-400 hover:bg-opacity-10 px-4 py-2 rounded-lg transition-all"
            >
              <LogOut size={18} />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
