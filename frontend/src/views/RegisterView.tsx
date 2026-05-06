import { useNavigate, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { User, Mail, Lock, Terminal, ChevronRight, ShieldCheck, Zap } from 'lucide-react';
import { MagneticButton } from '@/components/MagneticButton';

export const RegisterView = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await register(email, password, name);
      navigate({ to: '/' });
    } catch (err: any) {
      if (err.response) {
        setError(`REG_FAILED: ${err.response.data?.error || 'Error en el registro'}`);
      } else {
        setError('ERR_NET: No se pudo contactar con el servidor de identidades.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020408] p-6 font-sans relative overflow-hidden">
      {/* Cinematic Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-vscode-blue/10 blur-[160px] rounded-full" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-accent-purple/10 blur-[160px] rounded-full" />
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.03]" />
      </div>

      <div className="w-full max-w-[480px] z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-vscode-blue/40 blur-2xl rounded-full animate-pulse" />
            <img src="/assets/logo.png" alt="ScrumHub" className="w-16 h-16 relative object-contain drop-shadow-2xl" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight mb-2">Únete a ScrumHub</h1>
          <p className="text-sm text-vscode-text uppercase tracking-[0.2em] font-medium opacity-60">Empieza a gestionar con IA</p>
        </div>

        <div className="bg-[#0d1117] border border-white/10 rounded-[32px] overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.6)] backdrop-blur-3xl">
          <div className="p-8 md:p-12">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-vscode-blue uppercase tracking-widest flex items-center gap-2 ml-1">
                    <User size={14} /> Nombre Completo
                  </label>
                  <input 
                    type="text"
                    required
                    className="w-full bg-[#161b22] border border-white/5 p-4 rounded-2xl focus:border-vscode-blue focus:bg-[#1c2128] outline-none text-white transition-all text-base placeholder:text-white/10"
                    placeholder="Tu nombre"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-vscode-blue uppercase tracking-widest flex items-center gap-2 ml-1">
                    <Mail size={14} /> Correo Electrónico
                  </label>
                  <input 
                    type="email"
                    required
                    className="w-full bg-[#161b22] border border-white/5 p-4 rounded-2xl focus:border-vscode-blue focus:bg-[#1c2128] outline-none text-white transition-all text-base placeholder:text-white/10"
                    placeholder="ingeniero@scrumhub.ai"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-vscode-blue uppercase tracking-widest flex items-center gap-2 ml-1">
                    <Lock size={14} /> Contraseña Maestra
                  </label>
                  <input 
                    type="password"
                    required
                    className="w-full bg-[#161b22] border border-white/5 p-4 rounded-2xl focus:border-vscode-blue focus:bg-[#1c2128] outline-none text-white transition-all text-base placeholder:text-white/10"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <div className="bg-accent-red/10 border border-accent-red/20 p-4 rounded-2xl flex gap-3 animate-in fade-in zoom-in-95">
                  <Terminal size={18} className="text-accent-red shrink-0" />
                  <span className="text-sm text-accent-red font-bold leading-tight">{error}</span>
                </div>
              )}

              <MagneticButton 
                type="submit"
                disabled={isLoading}
                className="w-full bg-white text-black font-bold py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl hover:bg-vscode-blue hover:text-white transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="text-lg">Crear Cuenta</span>
                    <ChevronRight size={22} />
                  </>
                )}
              </MagneticButton>
            </form>

            <div className="mt-8 pt-8 border-t border-white/5">
              <Link 
                to="/login"
                className="flex items-center justify-center gap-2 text-sm text-vscode-text hover:text-white transition-colors group py-2"
              >
                ¿Ya tienes una identidad? <span className="text-vscode-blue font-bold group-hover:underline">Inicia Sesión</span>
              </Link>
            </div>
          </div>

          <div className="bg-white/5 px-8 py-4 flex items-center justify-between border-t border-white/5">
            <div className="flex items-center gap-4 opacity-40">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-white uppercase"><ShieldCheck size={12} /> SECURE_DATA</span>
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-white uppercase"><Zap size={12} /> AUTO_SYNC</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
