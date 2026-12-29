import type { ReactNode } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface AdminModalProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  maxWidthClass?: string;
  onClose: () => void;
  disabled?: boolean;
  success?: {
    title: string;
    message: string;
  };
  children: ReactNode;
}

export function AdminModal({
  title,
  subtitle,
  icon,
  maxWidthClass = 'max-w-3xl',
  onClose,
  disabled = false,
  success,
  children,
}: AdminModalProps) {
  const tituloId = 'admin-modal-titulo';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className={`bg-white rounded-3xl shadow-2xl w-full ${maxWidthClass} max-h-[90vh] overflow-hidden border border-slate-100`}
      >
        {success ? (
          <div className="px-8 py-12 text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" aria-hidden="true" />
            <h2 id={tituloId} className="text-2xl font-bold text-slate-900">
              {success.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{success.message}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 px-6 py-2.5 bg-[#0052cc] text-white text-sm font-bold rounded-xl"
            >
              Fechar
            </button>
          </div>
        ) : (
          <>
            <header className="flex items-center justify-between px-7 pt-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                {icon && (
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-[#0052cc]">
                    {icon}
                  </div>
                )}
                <div>
                  <h2 id={tituloId} className="text-xl font-bold text-slate-900">
                    {title}
                  </h2>
                  {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={disabled}
                aria-label="Fechar"
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="max-h-[calc(90vh-90px)] overflow-y-auto">{children}</div>
          </>
        )}
      </section>
    </div>
  );
}