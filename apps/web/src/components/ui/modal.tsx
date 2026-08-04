import React from 'react';

interface HeaderProfile {
  avatar?: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
}

interface ModalProps {
  open: boolean;
  title?: string;
  headerProfile?: HeaderProfile;
  onClose: () => void;
  children: React.ReactNode;
  widthClassName?: string;
}

export function Modal({
  open,
  title,
  headerProfile,
  onClose,
  children,
  widthClassName = 'max-w-xl',
}: ModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Dialog Card */}
      <div
        className={`relative z-10 w-full ${widthClassName} bg-[var(--background)] border border-border rounded-[var(--panel-radius)] shadow-2xl max-h-[90vh] flex flex-col animate-fadeIn`}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-border shrink-0 gap-4">
          {headerProfile ? (
            <div className="flex items-center gap-3.5 min-w-0">
              {headerProfile.avatar && (
                <div className="shrink-0">
                  {headerProfile.avatar}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-[var(--foreground)] leading-tight truncate">
                    {headerProfile.title}
                  </h2>
                  {headerProfile.badge && headerProfile.badge}
                </div>
                {headerProfile.subtitle && (
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5 truncate">
                    {headerProfile.subtitle}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <h2 className="text-base font-semibold text-[var(--foreground)]">{title}</h2>
          )}
          <button
            onClick={onClose}
            className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer pt-0.5"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
