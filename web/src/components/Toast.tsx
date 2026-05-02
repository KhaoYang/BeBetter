import { useEffect } from 'react';
import { createPortal } from 'react-dom';

type ToastProps = {
  message: string | null;
  onDismiss: () => void;
  duration?: number;
};

export default function Toast({ message, onDismiss, duration = 3000 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);

  if (!message) return null;

  return createPortal(
    <div
      role="status"
      className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-note-green border border-ink/20 shadow-note rounded-lg px-5 py-3 font-sans text-ink"
    >
      {message}
    </div>,
    document.body
  );
}