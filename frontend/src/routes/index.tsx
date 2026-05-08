import { createFileRoute, Link } from '@tanstack/react-router';
import { Bot, Zap, Shield, Cpu } from 'lucide-react';

export const Route = createFileRoute('/')({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen bg-editor-bg text-text-main flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium">
          <Zap size={14} />
          <span>Next-Gen Agile Orchestration</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold text-text-bright leading-tight">
          ScrumHub <span className="text-accent italic">AI</span>
        </h1>
        
        <p className="text-xl text-text-main/80 max-w-2xl mx-auto leading-relaxed">
          The agile workspace engineered for performance. Deep RAG integration, 
          real-time AI insights, and a developer-first interface.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/login" className="vsc-button px-8 py-3 text-lg font-semibold rounded shadow-lg shadow-accent/20">
            Get Started
          </Link>
          <button className="vsc-button-secondary px-8 py-3 text-lg font-semibold rounded">
            Documentation
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-border mt-12">
          <div className="p-4 space-y-2">
            <Bot className="text-accent mx-auto" size={32} />
            <h3 className="font-semibold text-text-bright">Native AI Agents</h3>
            <p className="text-sm text-text-main/60">Autonomous Scrum Masters and POs at your service.</p>
          </div>
          <div className="p-4 space-y-2">
            <Cpu className="text-accent mx-auto" size={32} />
            <h3 className="font-semibold text-text-bright">Vectorized Memory</h3>
            <p className="text-sm text-text-main/60">Every task, every comment, indexed for context-aware RAG.</p>
          </div>
          <div className="p-4 space-y-2">
            <Shield className="text-accent mx-auto" size={32} />
            <h3 className="font-semibold text-text-bright">Local Isolation</h3>
            <p className="text-sm text-text-main/60">Your data, your vault. Optimized for local development.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
