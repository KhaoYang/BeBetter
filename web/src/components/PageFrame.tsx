import type { ReactNode } from 'react';

type PageFrameProps = {
  children: ReactNode;
};

export default function PageFrame({ children }: PageFrameProps) {
  return (
    <div className="min-h-screen bg-ink/5 flex justify-center">
      {/*Mobile frame*/}
      <div className="w-[390px] min-h-screen bg-paper bg-notebook shadow-xl relative">
        {children}
      </div>
    </div>
  );
}