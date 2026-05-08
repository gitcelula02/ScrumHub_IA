import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, X } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { systemLog } from '../../utils/logger';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const ChatPanel: React.FC<{ projectId?: string; onClose?: () => void; isFullPage?: boolean }> = ({ projectId, onClose, isFullPage }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm your ScrumHub AI. How can I help you manage your project today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await aiService.chat(userMsg, messages, projectId);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      systemLog(`AI responded to user prompt.`, 'ai', 'info');
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Error connecting to AI service." }]);
      systemLog(`AI Chat failed.`, 'ai', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={isFullPage ? "flex flex-col h-full bg-vscode-bg" : "flex flex-col h-full bg-side-bar border-l border-border w-80 animate-in slide-in-from-right duration-300"}>
      {!isFullPage && (
        <div className="p-3 border-b border-border flex items-center justify-between bg-activity-bar/30">
          <div className="flex items-center gap-2 text-text-bright font-semibold text-sm">
            <Sparkles size={14} className="text-accent" />
            <span>Scrum Assistant</span>
          </div>
          {onClose && <X size={16} className="cursor-pointer text-text-main/50 hover:text-text-bright" onClick={onClose} />}
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`p-2 rounded-lg text-sm max-w-[85%] ${
              msg.role === 'user' 
              ? 'bg-accent text-white' 
              : 'bg-[#3c3c3c] text-text-main border border-border'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2 items-center text-text-main/40 text-xs animate-pulse">
            <Bot size={14} />
            <span>AI is thinking...</span>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-border bg-activity-bar/20">
        <div className="relative">
          <input
            className="vsc-input pr-10 py-2 rounded"
            placeholder="Ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <Send 
            size={16} 
            className={`absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer ${input ? 'text-accent' : 'text-text-main/20'}`}
            onClick={handleSend}
          />
        </div>
      </div>
    </div>
  );
};
