import React from 'react';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: 'danger' | 'primary';
  showCancel?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  isLoading = false,
  title,
  description,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  showCancel = true,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    // Backdrop — click outside to dismiss
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Dialog */}
      <div className="relative z-10 w-full max-w-md mx-4 bg-[var(--background)] border border-border rounded-[var(--panel-radius)] shadow-xl p-6 animate-fadeIn">
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-base font-semibold text-[var(--foreground)]">{title}</h2>
          <button
            onClick={onClose}
            className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors ml-4 mt-0.5"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Description */}
        <p className="text-sm text-[var(--muted-foreground)] mb-6">{description}</p>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3">
          {showCancel && (
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-5 py-2 text-sm font-medium rounded-full border border-border text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-5 py-2 text-sm font-medium rounded-full transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer ${
              confirmVariant === 'primary'
                ? 'bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white'
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            {isLoading && (
              <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
