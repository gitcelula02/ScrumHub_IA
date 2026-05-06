import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'outline' | 'default';
  hoverEffect?: boolean;
}

export const Card = ({ 
  children, 
  className, 
  variant = 'default', 
  hoverEffect = false, 
  ...props 
}: CardProps) => {
  const baseStyles = 'rounded-2xl transition-all duration-300';
  
  const variants = {
    glass: 'glass-card',
    outline: 'bg-white/5 border border-white/10 text-vscode-text',
    default: 'bg-vscode-sidebar border border-vscode-border p-6',
  };

  const hoverStyles = hoverEffect ? 'hover:scale-[1.02] hover:shadow-2xl hover:shadow-vscode-blue/10' : '';

  return (
    <div 
      className={cn(baseStyles, variants[variant], hoverStyles, className)} 
      {...props}
    >
      {children}
    </div>
  );
};
