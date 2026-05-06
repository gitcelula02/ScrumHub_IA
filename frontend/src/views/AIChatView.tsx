import { useQuery, useMutation } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { Sparkles, Send, Bot, User, Rocket, ShieldAlert, ListChecks, Terminal, Cpu, Code, Globe, ChevronRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/utils/cn';

export const AIChatView = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    { role: 'assistant', text: 'ScrumHub Strategic Intelligence Engine v2.0 initialized. Awaiting project synchronization or command input...' }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getProjects(),
  });

  const activeProject = projects?.[0];
  const projectId = activeProject?.id;

  const chatMutation = useMutation({
    mutationFn: (message: string) => projectService.chatWithProject(projectId!, message),
    onSuccess: (response) => {
      setMessages((prev) => [...prev, { role: 'assistant', text: response }]);
    },
    onError: () => {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'ERR_TIMEOUT: Strategic engine connection lost. Retrying synchronization...' }]);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !projectId) return;
    const msg = input;
    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    chatMutation.mutate(msg);
    setInput('');
  };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleClickChip = (text: string) => {
    setInput(text);
  };

  return (
    <div className="h-full flex flex-col bg-vscode-bg font-mono animate-fade-in overflow-hidden">
      <header className="h-14 px-8 border-b border-white/5 flex items-center justify-between bg-vscode-activity-bar/30 select-none">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-accent-purple/10 rounded">
            <Sparkles size={16} className="text-accent-purple" />
          </div>
          <div>
            <h2 className="text-[12px] font-black text-white uppercase tracking-widest leading-none">AI_Strategic_Engine</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[8px] font-bold text-accent-green bg-accent-green/10 px-1 rounded uppercase tracking-widest">Active_Node</span>
              <span className="text-[8px] text-vscode-text/30 font-bold uppercase tracking-widest">Protocol: SCRUM_INTEL_v2</span>
            </div>
          </div>
        </div>
        
        {activeProject && (
          <div className="flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 rounded text-[9px] font-bold text-vscode-text/60 select-none">
            <Rocket size={12} className="text-vscode-blue" />
            <span className="uppercase tracking-widest">SYNC_CONTEXT: {activeProject.name}</span>
          </div>
        )}
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-grid-white/[0.01]">
        {messages.map((msg, i) => (
          <div key={i} className={cn(
            "flex flex-col gap-2 max-w-4xl mx-auto animate-slide-up",
            msg.role === 'user' ? "items-end" : "items-start"
          )}>
            <div className="flex items-center gap-3 mb-1 px-1 opacity-40">
              {msg.role === 'assistant' ? (
                <>
                  <Bot size={12} className="text-vscode-blue" />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em]">INTELLIGENCE_CORE</span>
                </>
              ) : (
                <>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em]">LOCAL_COMMANDER</span>
                  <User size={12} className="text-accent-purple" />
                </>
              )}
            </div>
            
            <div className={cn(
              "p-5 rounded border text-[12px] leading-relaxed font-medium selection:bg-vscode-blue/30 whitespace-pre-wrap",
              msg.role === 'user' 
                ? "bg-vscode-blue/10 border-vscode-blue/30 text-white rounded-tr-none shadow-lg shadow-vscode-blue/5" 
                : "bg-vscode-sidebar/40 border-white/5 text-vscode-text/90 rounded-tl-none"
            )}>
              {msg.text}
            </div>
            <div className="text-[8px] font-bold opacity-10 uppercase tracking-widest px-1">
              {msg.role === 'user' ? 'SENT: OK' : 'GEN: 0.12s'}
            </div>
          </div>
        ))}
        
        {chatMutation.isPending && (
          <div className="flex flex-col gap-2 max-w-4xl mx-auto animate-pulse">
            <div className="flex items-center gap-3 mb-1 px-1 opacity-20">
              <Bot size={12} />
              <span className="text-[9px] font-black uppercase tracking-[0.2em]">THINKING...</span>
            </div>
            <div className="w-16 h-8 bg-white/5 rounded border border-white/5 flex items-center justify-center gap-1">
              <div className="w-1 h-1 bg-vscode-blue/50 rounded-full animate-bounce" />
              <div className="w-1 h-1 bg-vscode-blue/50 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1 h-1 bg-vscode-blue/50 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="p-8 border-t border-white/5 bg-vscode-activity-bar/20">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex gap-2">
            <button 
              onClick={() => handleClickChip('ANALYZE_BACKLOG_FOR_BOTTLENECKS')}
              className="px-3 py-1.5 bg-white/5 border border-white/5 rounded text-[8px] font-black text-vscode-text/40 hover:text-white hover:border-white/20 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <ListChecks size={10} /> ANALYZE_BACKLOG
            </button>
            <button 
              onClick={() => handleClickChip('DETERMINE_TECHNICAL_DEBT_RISKS')}
              className="px-3 py-1.5 bg-white/5 border border-white/5 rounded text-[8px] font-black text-vscode-text/40 hover:text-accent-red hover:border-accent-red/20 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <ShieldAlert size={10} /> SECURITY_SCAN
            </button>
          </div>

          <form onSubmit={handleSubmit} className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-vscode-blue/40">
              <ChevronRight size={16} />
            </div>
            <input 
              autoFocus
              type="text"
              placeholder={projectId ? 'AWAITING_INPUT...' : 'ERROR: NO_ACTIVE_WORKSPACE_DETECTED'}
              className="w-full bg-vscode-bg border border-white/10 rounded p-4 pl-10 pr-16 text-[12px] focus:border-vscode-blue/50 outline-none transition-all placeholder:text-vscode-text/10"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!projectId}
            />
            <button 
              type="submit" 
              disabled={!projectId || chatMutation.isPending}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-vscode-blue/10 hover:bg-vscode-blue text-white rounded transition-all disabled:opacity-0"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>

      <footer className="h-8 bg-vscode-activity-bar border-t border-white/5 flex items-center px-8 text-[9px] font-bold text-vscode-text/30 justify-between select-none">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Terminal size={10} /> SHELL: AI_CMD</span>
          <span className="flex items-center gap-1"><Cpu size={10} /> ENGINE: GPT-4O</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-vscode-blue"><Code size={10} className="inline mr-1" /> JSON_STREAM: OK</span>
          <span className="text-accent-green"><Globe size={10} className="inline mr-1" /> SYNC: STABLE</span>
        </div>
      </footer>
    </div>
  );
};
