import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-enter fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-[#27272A] bg-[#18181B]/95 px-4 py-3 text-xs font-medium text-[#F4F4F5] shadow-xl backdrop-blur-md"
    >
      <Check className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
