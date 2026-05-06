import type { LucideIcon } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  loading?: boolean;
}

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  icon: Icon, 
  loading, 
  className, 
  disabled,
  ...props 
}: ButtonProps) => {
  const variants = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    outline: 'bg-transparent border border-white/10 hover:bg-white/5 text-vscode-text px-4 py-2 rounded-xl transition-all active:scale-95 flex items-center gap-2',
    danger: 'bg-accent-red hover:bg-accent-red/90 text-white font-bold py-2.5 px-5 rounded-xl transition-all active:scale-95 flex items-center gap-2 shadow-lg shadow-accent-red/20',
  };

  const sizes = {
    sm: 'py-1.5 px-3 text-[10px]',
    md: 'py-2.5 px-5 text-sm',
    lg: 'py-3.5 px-8 text-base',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(variants[variant], sizes[size], loading && 'opacity-70 cursor-not-allowed', className)}
      {...props}
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : Icon && (
        <Icon size={size === 'sm' ? 14 : 18} />
      )}
      {children}
    </button>
  );
};
