import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from '@tanstack/react-router';
import { Lock, Mail, Terminal, AlertCircle } from 'lucide-react';

export const LoginView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate({ to: '/dashboard' });
    } catch (err: unknown) {
      const errorMsg = (err as { response?: { data?: { error?: string } } }).response?.data?.error || 'Invalid credentials';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-editor-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-side-bar border border-border shadow-2xl rounded-lg overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="bg-activity-bar px-4 py-2 flex items-center gap-2 border-b border-border">
          <Terminal size={14} className="text-accent" />
          <span className="text-xs font-mono text-text-main/70 italic">auth_session.sh — ScrumHub</span>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-bright">User Authentication</h2>
            <p className="text-sm text-text-main/50 mt-1">Please enter your secure credentials</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded text-sm flex items-start gap-3">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-text-main/40 uppercase tracking-widest">Email Address</label>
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
              <label className="text-[10px] font-bold text-text-main/40 uppercase tracking-widest">Security Token</label>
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
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center pt-4 border-t border-border">
            <p className="text-sm text-text-main/40">
              New to ScrumHub? {' '}
              <Link to="/register" className="text-accent hover:underline">Request access</Link>
            </p>
          </div>
        </div>

        <div className="bg-activity-bar/50 px-4 py-2 text-[10px] font-mono text-text-main/30 flex justify-between">
          <span>SECURE PROTOCOL v1.0.4</span>
          <span>EST: 07:12:45</span>
        </div>
      </div>
    </div>
  );
};
