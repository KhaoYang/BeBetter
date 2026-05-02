import type { ReactNode, MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';

type PillButtonProps = {
  children: ReactNode;
  to?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const variantClasses = {
  primary: 'bg-accent text-white hover:opacity-90',
  secondary: 'bg-white text-ink border border-ink/20 hover:bg-ink/5',
};

const sizeClasses = {
  sm: 'px-4 py-1 text-sm',
  md: 'px-6 py-2 text-base',
  lg: 'px-8 py-3 text-lg',
};

export default function PillButton({
  children,
  to,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
}: PillButtonProps) {
  const classes = `inline-block rounded-full font-sans font-semibold transition-colors ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={classes}>
      {children}
    </button>
  );
}