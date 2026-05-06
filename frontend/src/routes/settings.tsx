import { createFileRoute } from '@tanstack/react-router';
import { Settings, Cpu, Globe, Bell, Lock } from 'lucide-react';

export const Route = createFileRoute('/settings')({
  component: () => <SettingsPage />,
});

const SettingsPage = () => {
  const sections = [
    { id: 'general', icon: Globe, title: 'General', desc: 'Idioma, región y preferencias globales.' },
    { id: 'ai', icon: Cpu, title: 'IA y RAG', desc: 'Configuración de modelos y límites de tokens.' },
    { id: 'notifications', icon: Bell, title: 'Notificaciones', desc: 'Alertas de Slack, Email y Discord.' },
    { id: 'security', icon: Lock, title: 'Seguridad', desc: 'Tokens de API y llaves de acceso.' },
  ];

  return (
    <div className="max-w-4xl mx-auto py-10 px-6">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2 bg-vscode-sidebar rounded-lg border border-vscode-border text-vscode-blue">
          <Settings size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-vscode-text-bright">Configuración de ScrumHub</h1>
          <p className="text-sm opacity-60">Personaliza tu entorno de trabajo y agentes de IA.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map(section => (
          <div key={section.id} className="bg-vscode-sidebar border border-vscode-border p-6 rounded-xl hover:border-vscode-blue transition-all cursor-pointer group">
            <div className="flex items-center gap-4 mb-3">
              <section.icon className="text-vscode-blue opacity-70 group-hover:opacity-100" size={24} />
              <h3 className="font-semibold text-vscode-text-bright">{section.title}</h3>
            </div>
            <p className="text-xs opacity-50 leading-relaxed">{section.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 p-6 bg-vscode-sidebar border border-vscode-border rounded-xl">
        <h4 className="text-sm font-bold uppercase tracking-widest opacity-40 mb-6">Estado del Sistema</h4>
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="opacity-60">PostgreSQL (RAG Store)</span>
            <span className="text-green-500 font-bold uppercase flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Conectado
            </span>
          </div>
           <div className="flex justify-between items-center text-xs">
            <span className="opacity-60">MongoDB (Doc Store)</span>
            <span className="text-green-500 font-bold uppercase flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Conectado
            </span>
          </div>
           <div className="flex justify-between items-center text-xs">
            <span className="opacity-60">OpenAI API Gateway</span>
            <span className="text-yellow-500 font-bold uppercase flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" /> Latencia Alta
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
