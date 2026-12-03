"use client";

import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminPageHeaderProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
}

export function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--adm-border)]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--adm-fg)]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[var(--adm-fg-muted)]">
          {description}
        </p>
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function AdminButton({
  variant = 'primary',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}) {
  const styles = {
    primary:
      'bg-[#eb0a1e] hover:bg-[#d1081a] text-white border border-transparent shadow-xs disabled:opacity-50',
    secondary:
      'bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] text-[var(--adm-fg)] border border-[var(--adm-border-strong)] disabled:opacity-50',
    ghost:
      'bg-transparent hover:bg-[var(--adm-hover)] text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] border border-transparent',
    danger:
      'bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/25',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed',
        styles[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function AdminBadge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
  children: React.ReactNode;
}) {
  const tones = {
    neutral: 'adm-badge-neutral',
    success: 'adm-badge-success',
    warning: 'adm-badge-warning',
    danger: 'adm-badge-danger',
    info: 'adm-badge-info',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function AdminModal({
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-lg',
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm"
      style={{ backgroundColor: 'var(--adm-modal-backdrop)' }}
      onClick={onClose}
    >
      <div
        className={cn(
          'adm-surface relative w-full rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden text-[var(--adm-fg)]',
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--adm-border)]">
          <div>
            <h2 className="text-lg font-semibold text-[var(--adm-fg)]">{title}</h2>
            {subtitle && (
              <p className="text-xs text-[var(--adm-fg-muted)] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--adm-fg-subtle)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
