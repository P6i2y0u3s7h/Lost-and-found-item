import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

interface LogoProps {
  to?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  light?: boolean;
}

export function Logo({ to = '/', size = 'md', className, light = false }: LogoProps) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-10 h-10' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link
      to={to}
      className={cn('inline-flex items-center gap-2.5 group select-none', className)}
    >
      <div
        className={cn(
          'relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] text-white shadow-sm shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105',
          iconSize
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-5 h-5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
          <circle cx="12" cy="10.5" r="2.3" />
          <path d="M16.5 16.5L19 19" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display font-bold tracking-tight',
            textSize,
            light ? 'text-white' : 'text-[#0F172A]'
          )}
        >
          Find<span className="text-[#4F46E5]">It</span>
        </span>
      </div>
    </Link>
  );
}
