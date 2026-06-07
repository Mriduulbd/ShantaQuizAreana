/**
 * Shared atomic UI components.
 * Design: Navy + Orange brand palette, DM Sans body, Playfair Display headings.
 * All components are accessible: focus rings, aria labels, keyboard nav.
 */
import { clsx } from 'clsx';
import { X, Loader2 } from 'lucide-react';

// ── Button ────────────────────────────────────────────────────────────────────
export const Button = ({
  children, onClick, variant = 'primary', size = 'md',
  disabled, loading, className, type = 'button', ...rest
}) => {
  const base = 'inline-flex items-center justify-center gap-2 font-body font-600 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed select-none';
  const variants = {
    primary:   'bg-brand-500 hover:bg-brand-600 text-white focus:ring-brand-400 shadow-lg shadow-brand-500/25',
    secondary: 'bg-navy-700 hover:bg-navy-800 text-white focus:ring-navy-500 shadow-lg shadow-navy-700/25',
    outline:   'border-2 border-navy-700 text-navy-700 hover:bg-navy-700 hover:text-white focus:ring-navy-500',
    ghost:     'text-navy-700 hover:bg-navy-50 focus:ring-navy-300',
    danger:    'bg-red-500 hover:bg-red-600 text-white focus:ring-red-400 shadow-lg shadow-red-500/25',
    success:   'bg-emerald-500 hover:bg-emerald-600 text-white focus:ring-emerald-400 shadow-lg shadow-emerald-500/25',
    warning:   'bg-amber-500 hover:bg-amber-600 text-white focus:ring-amber-400',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
    xl: 'px-9 py-4 text-lg',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={clsx(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};

// ── Input ─────────────────────────────────────────────────────────────────────
export const Input = ({ label, error, className, icon: Icon, ...rest }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-semibold text-navy-800 font-body">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />}
      <input
        className={clsx(
          'w-full rounded-xl border-2 bg-white px-4 py-2.5 text-sm font-body text-navy-900 placeholder-navy-300',
          'transition-all duration-200 outline-none',
          'focus:border-brand-400 focus:ring-2 focus:ring-brand-100',
          error ? 'border-red-400' : 'border-navy-200 hover:border-navy-300',
          Icon && 'pl-10',
          className
        )}
        {...rest}
      />
    </div>
    {error && <p className="text-xs text-red-500 font-body">{error}</p>}
  </div>
);

// ── Textarea ──────────────────────────────────────────────────────────────────
export const Textarea = ({ label, error, className, rows = 3, ...rest }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-semibold text-navy-800 font-body">{label}</label>}
    <textarea
      rows={rows}
      className={clsx(
        'w-full rounded-xl border-2 bg-white px-4 py-2.5 text-sm font-body text-navy-900 placeholder-navy-300 resize-none',
        'transition-all duration-200 outline-none',
        'focus:border-brand-400 focus:ring-2 focus:ring-brand-100',
        error ? 'border-red-400' : 'border-navy-200 hover:border-navy-300',
        className
      )}
      {...rest}
    />
    {error && <p className="text-xs text-red-500 font-body">{error}</p>}
  </div>
);

// ── Select ────────────────────────────────────────────────────────────────────
export const Select = ({ label, error, children, className, ...rest }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-semibold text-navy-800 font-body">{label}</label>}
    <select
      className={clsx(
        'w-full rounded-xl border-2 bg-white px-4 py-2.5 text-sm font-body text-navy-900 appearance-none cursor-pointer',
        'transition-all duration-200 outline-none',
        'focus:border-brand-400 focus:ring-2 focus:ring-brand-100',
        error ? 'border-red-400' : 'border-navy-200 hover:border-navy-300',
        className
      )}
      {...rest}
    >
      {children}
    </select>
    {error && <p className="text-xs text-red-500 font-body">{error}</p>}
  </div>
);

// ── Modal ─────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, maxW = 'max-w-2xl' }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/70 backdrop-blur-sm animate-fade-in"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={clsx('bg-white rounded-2xl shadow-2xl w-full animate-bounce-in', maxW)}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-navy-100">
          <h2 className="font-display text-xl font-bold text-navy-900">{title}</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-navy-50 text-navy-400 hover:text-navy-700 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

// ── Badge ─────────────────────────────────────────────────────────────────────
export const Badge = ({ children, variant = 'default', className }) => {
  const variants = {
    default:   'bg-navy-100 text-navy-700',
    success:   'bg-emerald-100 text-emerald-700',
    warning:   'bg-amber-100 text-amber-700',
    danger:    'bg-red-100 text-red-700',
    brand:     'bg-brand-100 text-brand-700',
    published: 'bg-emerald-100 text-emerald-700',
    paused:    'bg-amber-100 text-amber-700',
    draft:     'bg-navy-100 text-navy-500',
  };
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold font-body', variants[variant], className)}>
      {children}
    </span>
  );
};

// ── Card ──────────────────────────────────────────────────────────────────────
export const Card = ({ children, className, hover = false }) => (
  <div
    className={clsx(
      'bg-white rounded-2xl border border-navy-100 shadow-sm',
      hover && 'hover:shadow-md hover:border-brand-200 transition-all duration-200 cursor-pointer',
      className
    )}
  >
    {children}
  </div>
);

// ── Empty State ───────────────────────────────────────────────────────────────
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
    <div className="w-16 h-16 rounded-2xl bg-navy-50 flex items-center justify-center mb-4">
      {Icon && <Icon className="w-8 h-8 text-navy-300" />}
    </div>
    <h3 className="font-display text-lg font-bold text-navy-700 mb-1">{title}</h3>
    <p className="text-sm font-body text-navy-400 mb-6 max-w-xs">{description}</p>
    {action}
  </div>
);

// ── Spinner ───────────────────────────────────────────────────────────────────
export const Spinner = ({ className }) => (
  <Loader2 className={clsx('animate-spin text-brand-500', className || 'w-6 h-6')} />
);

// ── Stats Card ────────────────────────────────────────────────────────────────
export const StatsCard = ({ label, value, icon: Icon, color = 'brand' }) => {
  const colors = {
    brand:   'bg-brand-50 text-brand-600',
    navy:    'bg-navy-50 text-navy-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber:   'bg-amber-50 text-amber-600',
  };
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center', colors[color])}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
        <div>
          <p className="text-sm font-body text-navy-400">{label}</p>
          <p className="text-2xl font-display font-bold text-navy-900">{value}</p>
        </div>
      </div>
    </Card>
  );
};

// ── Confirm Dialog ─────────────────────────────────────────────────────────────
export const ConfirmDialog = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', variant = 'danger' }) => (
  <Modal open={open} onClose={onClose} title={title} maxW="max-w-sm">
    <p className="text-sm font-body text-navy-600 mb-6">{message}</p>
    <div className="flex gap-3 justify-end">
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button variant={variant} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
    </div>
  </Modal>
);
