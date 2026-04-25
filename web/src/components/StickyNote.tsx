import type { ReactNode } from 'react';

type StickyNoteProps = {
  children: ReactNode;
  color?: string;
  rotate?: number;
  pin?: string;
  className?: string;
};

export default function StickyNote({
  children,
  color = 'bg-note-cream',
  rotate = 0,
  className = '',
}: StickyNoteProps) {
  return (
    <div
      className={`relative ${color} shadow-note p-5 ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {/*Tape strip at the top-center*/}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-tape/70 rounded-sm">
        
      </div>

      {children}
    </div>
  );
}