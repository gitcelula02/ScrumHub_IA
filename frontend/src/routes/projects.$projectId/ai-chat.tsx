import { createFileRoute } from '@tanstack/react-router';
import { ChatPanel } from '../../components/ai/ChatPanel';
import { MessageSquare, Cpu, Sparkles } from 'lucide-react';

export const Route = createFileRoute('/projects/$projectId/ai-chat')({
  component: ProjectAIChatView,
});

function ProjectAIChatView() {
  const { projectId } = Route.useParams();

  return (
    <div className="flex flex-col h-full bg-vscode-bg font-mono animate-in fade-in duration-500 overflow-hidden">
      <header className="h-14 px-6 border-b border-white/5 flex items-center justify-between bg-activity-bar/30">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-accent/10 rounded">
            <MessageSquare size={16} className="text-accent" />
          </div>
          <h2 className="text-[12px] font-black text-white/90 tracking-tighter uppercase leading-none">
            Project Intelligence Hub
          </h2>
        </div>
        
        <div className="flex items-center gap-2 text-[10px] font-bold text-accent px-3 py-1 bg-accent/10 border border-accent/20 rounded-full animate-pulse">
          <Sparkles size={12} />
          <span>RAG_CONTEXT: ACTIVE</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col min-h-0 relative">
        {/* Full size ChatPanel logic instead of a sidebar */}
        <ChatPanel 
          projectId={projectId} 
          onClose={() => {}} 
          isFullPage={true} 
        />
      </div>

      <footer className="h-8 bg-activity-bar/50 border-t border-white/5 flex items-center px-6 justify-between text-[9px] font-bold text-text-main/30">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Cpu size={10} /> LLM_ORCHESTRATOR: ONLINE</span>
        </div>
        <div className="flex items-center gap-4 text-accent/40">
          <span>TOKEN_USAGE: NOMINAL</span>
        </div>
      </footer>
    </div>
  );
}
