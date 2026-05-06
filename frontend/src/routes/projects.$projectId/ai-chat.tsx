import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import { Sparkles, Send, Bot } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export const Route = createFileRoute('/projects/$projectId/ai-chat')({
  component: () => <ProjectAIChat />,
});

const ProjectAIChat = () => {
  const { projectId } = Route.useParams();
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([
    { role: 'assistant', text: 'Hola, soy el experto Scrum de ScrumHub. Pregúntame sobre este proyecto.' }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProjectDetails(projectId),
  });

  const chatMutation = useMutation({
    mutationFn: (message: string) => projectService.chatWithProject(projectId, message),
    onSuccess: (response) => {
      setMessages((prev) => [...prev, { role: 'assistant', text: response }]);
    },
    onError: () => {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Error al conectar con la IA. Intenta de nuevo.' }]);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { role: 'user', text: input }]);
    chatMutation.mutate(input);
    setInput('');
  };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-vscode-bg border border-vscode-border rounded-lg overflow-hidden shadow-2xl">
      <div className="bg-vscode-sidebar p-3 border-b border-vscode-border flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Sparkles className="text-vscode-blue" size={18} />
          <h2 className="text-sm font-bold uppercase tracking-wider">Scrum Consultant IA</h2>
        </div>
        {project && <span className="text-[10px] opacity-40">{project.name}</span>}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-auto p-6 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-vscode-blue' : 'bg-vscode-sidebar border border-vscode-border'}`}>
              {msg.role === 'user' ? 'U' : <Bot size={18} />}
            </div>
            <div className={`max-w-[80%] p-4 rounded-lg text-sm leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-vscode-blue bg-opacity-20 border border-vscode-blue border-opacity-30' : 'bg-vscode-sidebar border border-vscode-border'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {chatMutation.isPending && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded flex items-center justify-center bg-vscode-sidebar border border-vscode-border">
              <Bot size={18} />
            </div>
            <div className="text-sm opacity-50 animate-pulse">Pensando...</div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 bg-vscode-sidebar border-t border-vscode-border">
        <div className="relative">
          <textarea
            rows={3}
            placeholder="Escribe tu consulta sobre el backlog, sprints o epics..."
            className="w-full bg-vscode-bg border border-vscode-border rounded-lg p-4 pr-14 text-sm focus:border-vscode-blue outline-none resize-none transition-all"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={chatMutation.isPending}
            className="absolute right-3 bottom-3 p-2 bg-vscode-blue text-white rounded-lg hover:bg-opacity-90 shadow-lg disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="mt-2 flex gap-4 text-[10px] opacity-40">
          <span>Sugiere Épicas</span>
          <span>Analiza Riesgos</span>
          <span>Redacta User Stories</span>
        </div>
      </form>
    </div>
  );
};
