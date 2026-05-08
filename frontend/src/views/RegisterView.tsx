import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from '@tanstack/react-router';
import { User, Mail, Lock, Terminal, AlertCircle } from 'lucide-react';

export const RegisterView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(email, password, username);
      navigate({ to: '/dashboard' });
    } catch (err: unknown) {
      const errorMsg = (err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Registration failed';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-editor-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-side-bar border border-border shadow-2xl rounded-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-activity-bar px-4 py-2 flex items-center gap-2 border-b border-border">
          <Terminal size={14} className="text-accent" />
          <span className="text-xs font-mono text-text-main/70 italic">provision_user.sh — ScrumHub</span>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-bright">New Identity</h2>
            <p className="text-sm text-text-main/50 mt-1">Initialize your system access</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded text-sm flex items-start gap-3">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-text-main/40 uppercase tracking-widest">Username</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-main/20 group-focus-within:text-accent transition-colors" size={14} />
                <input
                  type="text"
                  required
                  className="vsc-input pl-10 h-10 rounded border-white/5"
                  placeholder="scrum_master_99"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-text-main/40 uppercase tracking-widest">Email</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-main/20 group-focus-within:text-accent transition-colors" size={14} />
                <input
                  type="email"
                  required
                  className="vsc-input pl-10 h-10 rounded border-white/5"
                  placeholder="name@scrumhub.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-text-main/40 uppercase tracking-widest">Master Password</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-main/20 group-focus-within:text-accent transition-colors" size={14} />
                <input
                  type="password"
                  required
                  className="vsc-input pl-10 h-10 rounded border-white/5"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="vsc-button w-full h-11 rounded font-bold text-base mt-2"
            >
              {loading ? 'Initializing...' : 'Create Account'}
            </button>
          </form>

          <div className="text-center pt-4 border-t border-border">
            <p className="text-sm text-text-main/40">
              Already have an account? {' '}
              <Link to="/login" className="text-accent hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
