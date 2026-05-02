import type { ReactNode } from 'react';

type PageFrameProps = {
  children: ReactNode;
};

export default function PageFrame({ children }: PageFrameProps) {
  return (
    <div className="min-h-screen bg-paper bg-notebook relative">
      {children}
    </div>
  );
}