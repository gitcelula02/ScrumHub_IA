import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, Clock, CheckCircle, PlusCircle, AlertCircle } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';

interface ActivityLog {
  _id: string;
  type: string;
  action: string;
  description: string;
  metadata: {
    user?: string;
    [key: string]: unknown;
  };
  timestamp: string;
}

interface ActivityFeedProps {
  projectId?: string;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ projectId }) => {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const socket = useSocket(projectId);

  const { data: initialActivities, isLoading } = useQuery<ActivityLog[]>({
    queryKey: ['activities', projectId],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/projects/${projectId}/activity`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!response.ok) throw new Error('Failed to fetch activity');
      return response.json();
    },
    enabled: !!projectId
  });

  // Sync initial activities to local state for live updates
  useEffect(() => {
    if (initialActivities) {
      setActivities(initialActivities);
    }
  }, [initialActivities]);

  useEffect(() => {
    if (!socket) return;

    const handleNewActivity = (activity: ActivityLog) => {
      setActivities(prev => [activity, ...prev].slice(0, 50));
    };

    socket.on('activity-log', handleNewActivity);
    return () => {
      socket.off('activity-log', handleNewActivity);
    };
  }, [socket]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'TASK_CREATED': return <PlusCircle size={14} className="text-vscode-blue" />;
      case 'TASK_UPDATED': return <CheckCircle size={14} className="text-accent-green" />;
      case 'PROJECT_CREATED': return <Activity size={14} className="text-accent-purple" />;
      default: return <AlertCircle size={14} className="text-vscode-text" />;
    }
  };

  if (isLoading) return <div className="p-4 text-xs animate-pulse text-vscode-text/60 italic">Sincronizando flujo de actividad...</div>;

  return (
    <div className="flex flex-col gap-4 overflow-y-auto max-h-full pr-2 custom-scrollbar animate-in fade-in slide-in-from-right-4 duration-500">
      {activities.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 opacity-20 text-center gap-4">
          <Activity size={48} strokeWidth={1} />
          <p className="text-xs font-medium tracking-widest uppercase">Sin señales de vida aún</p>
        </div>
      )}
      
      {activities.map((log) => (
        <div 
          key={log._id} 
          className="group relative pl-6 border-l border-white/5 pb-4 last:pb-0"
        >
          <div className="absolute left-[-5px] top-0 bg-vscode-sidebar border border-white/10 rounded-full p-1 z-10 shadow-lg">
            {getIcon(log.type)}
          </div>
          
          <div className="glass border border-white/5 rounded-xl p-3 hover:bg-white/10 transition-all cursor-default group-hover:border-white/10 shadow-sm">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black text-vscode-blue/80 uppercase tracking-widest">
                {log.action.replace(/-/g, ' ')}
              </span>
              <div className="flex items-center gap-1 opacity-40 text-[9px] font-mono">
                <Clock size={10} />
                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-vscode-text/80 group-hover:text-vscode-text-bright transition-colors">
              {log.description}
            </p>
            {log.metadata?.user && (
              <div className="mt-2.5 pt-2.5 border-t border-white/5 flex items-center gap-1.5 opacity-40 text-[9px] font-bold">
                <div className="w-4 h-4 rounded-full bg-linear-to-br from-vscode-blue to-accent-purple flex items-center justify-center text-[8px] text-white">
                  {log.metadata.user.charAt(0).toUpperCase()}
                </div>
                <span>{log.metadata.user}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
