"use client";

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[var(--adm-border)]">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--adm-fg)]">
          {title}
        </h1>
        {description && (
          <p className="mt-0.5 text-xs text-[var(--adm-fg-subtle)]">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function AdminButton({
  variant = 'primary',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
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
    success:
      'bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent shadow-xs disabled:opacity-50',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed',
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

export interface AdminSelectOption {
  value: string;
  label: string;
  dotColor?: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}

interface AdminSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: AdminSelectOption[];
  placeholder?: string;
  variant?: 'default' | 'pill';
  className?: string;
  menuWidth?: number;
}

export function AdminSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  variant = 'default',
  className,
}: AdminSelectProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number; theme: string } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const width = Math.max(rect.width, 168);
    const left = Math.min(rect.left, window.innerWidth - width - 12);
    const theme =
      document.querySelector('.admin-shell-root')?.getAttribute('data-admin-theme') || 'light';
    setCoords({
      top: rect.bottom + 6,
      left: Math.max(12, left),
      width,
      theme,
    });
  };

  const toggleOpen = () => {
    if (!open) {
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    const handleScrollOrResize = () => {
      updatePosition();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open]);

  const pillToneClass = selected?.tone ? `adm-badge-${selected.tone}` : 'adm-badge-neutral';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        className={cn(
          variant === 'pill'
            ? `inline-flex items-center justify-between gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium cursor-pointer transition-opacity hover:opacity-90 ${pillToneClass}`
            : 'adm-input flex items-center justify-between gap-2 px-3 py-2 text-sm text-left cursor-pointer',
          className
        )}
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          {selected?.dotColor && (
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: selected.dotColor }}
            />
          )}
          <span className="truncate">{selected?.label || placeholder}</span>
        </span>
        <ChevronDown
          size={variant === 'pill' ? 12 : 14}
          className={cn(
            'shrink-0 opacity-60 transition-transform duration-150',
            open && 'rotate-180'
          )}
        />
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={menuRef}
            data-admin-theme={coords.theme}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              minWidth: coords.width,
              maxWidth: '280px',
              backgroundColor: 'var(--adm-surface)',
              borderColor: 'var(--adm-border-strong)',
              color: 'var(--adm-fg)',
            }}
            className="z-[100] rounded-xl border p-1 shadow-xl max-h-64 overflow-y-auto font-sans"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs sm:text-sm transition-colors cursor-pointer',
                    isSelected
                      ? 'font-semibold bg-[var(--adm-nav-active-bg)] text-[var(--adm-nav-active-fg)]'
                      : 'text-[var(--adm-fg)] hover:bg-[var(--adm-hover)]'
                  )}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    {opt.dotColor && (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: opt.dotColor }}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && <Check size={13} className="shrink-0" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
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
        <div className="flex items-start justify-between gap-4 px-5 py-3.5 border-b border-[var(--adm-border)]">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-[var(--adm-fg)]">{title}</h2>
            {subtitle && (
              <p className="text-xs text-[var(--adm-fg-subtle)] mt-0.5">{subtitle}</p>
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

export function AdminConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <AdminModal title={title} onClose={loading ? () => {} : onCancel} maxWidth="max-w-sm">
      <div className="p-5 space-y-4">
        {message && (
          <p className="text-sm text-[var(--adm-fg-muted)] leading-relaxed">{message}</p>
        )}
        <div className="flex items-center justify-end gap-2">
          <AdminButton type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </AdminButton>
          <AdminButton
            type="button"
            variant="danger"
            onClick={onConfirm}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white border-transparent"
          >
            {loading ? 'Please wait...' : confirmLabel}
          </AdminButton>
        </div>
      </div>
    </AdminModal>
  );
}
