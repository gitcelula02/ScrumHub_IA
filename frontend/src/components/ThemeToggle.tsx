import { useState, useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';

type Theme = 'light' | 'dark' | 'system';

export const ThemeToggle = () => {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'system';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    const applyTheme = (t: Theme) => {
      root.removeAttribute('data-theme');
      if (t === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.setAttribute('data-theme', systemTheme);
      } else {
        root.setAttribute('data-theme', t);
      }
    };

    applyTheme(theme);
    localStorage.setItem('theme', theme);

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme('system');
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  const themes: { id: Theme; icon: typeof Sun; label: string }[] = [
    { id: 'light', icon: Sun, label: 'LIGHT' },
    { id: 'dark', icon: Moon, label: 'DARK' },
    { id: 'system', icon: Monitor, label: 'SYSTEM' },
  ];

  return (
    <div className="flex items-center bg-vscode-sidebar/50 border border-white/10 rounded-full p-1 gap-1">
      {themes.map((t) => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id)}
          title={t.label}
          className={`p-1.5 rounded-full transition-all duration-300 ${
            theme === t.id 
              ? 'bg-vscode-active text-white shadow-lg' 
              : 'text-vscode-text hover:text-vscode-text-bright hover:bg-white/5'
          }`}
        >
          <t.icon size={12} />
        </button>
      ))}
    </div>
  );
};
