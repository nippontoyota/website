"use client";

import { useToastStore, ToastItem } from '@/lib/toast';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

interface ToastContainerProps {
  theme?: 'dark' | 'light';
}

export default function ToastContainer({ theme = 'light' }: ToastContainerProps) {
  const { toasts, removeToast } = useToastStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 sm:bottom-6 right-0 sm:right-6 left-0 sm:left-auto mx-auto sm:mx-0 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <ToastCard
            key={t.id}
            toast={t}
            onDismiss={() => removeToast(t.id)}
            theme={theme}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({
  toast,
  onDismiss,
  theme,
}: {
  toast: ToastItem;
  onDismiss: () => void;
  theme: 'dark' | 'light';
}) {
  const isLight = theme === 'light';

  const typeConfig = {
    success: {
      icon: CheckCircle2,
      iconColor: isLight ? 'text-emerald-600' : 'text-emerald-400',
      badgeBg: isLight ? 'bg-emerald-50' : 'bg-emerald-500/15',
    },
    error: {
      icon: AlertCircle,
      iconColor: isLight ? 'text-red-600' : 'text-red-400',
      badgeBg: isLight ? 'bg-red-50' : 'bg-red-500/15',
    },
    info: {
      icon: Info,
      iconColor: isLight ? 'text-slate-600' : 'text-zinc-300',
      badgeBg: isLight ? 'bg-slate-100' : 'bg-white/10',
    },
  }[toast.type];

  const Icon = typeConfig.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
      className={`pointer-events-auto rounded-xl border flex items-center gap-3 p-3.5 shadow-lg ${
        isLight
          ? 'bg-white text-slate-900 border-slate-200'
          : 'bg-[#141418] text-zinc-100 border-white/15'
      }`}
      role="alert"
    >
      <div className={`p-1.5 rounded-lg shrink-0 ${typeConfig.badgeBg} ${typeConfig.iconColor}`}>
        <Icon size={16} />
      </div>

      <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>

      <button
        type="button"
        onClick={onDismiss}
        className={`p-1 rounded-md transition-colors cursor-pointer ${
          isLight ? 'text-slate-400 hover:text-slate-700' : 'text-zinc-500 hover:text-white'
        }`}
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>
    </motion.div>
  );
}
