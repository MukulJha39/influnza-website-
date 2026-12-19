import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, Ref, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');

type ButtonVariant = 'primary' | 'soft' | 'ghost';

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-linear-to-r from-brand-600 to-brand-500 text-white shadow-[0_10px_24px_-10px_rgba(109,40,217,.7)] hover:from-brand-700 hover:to-brand-600 hover:shadow-[0_14px_28px_-12px_rgba(109,40,217,.75)]',
  soft: 'bg-white/85 text-brand-700 shadow-sm ring-1 ring-brand-100 hover:bg-white hover:ring-brand-200',
  ghost: 'text-ink hover:bg-white/60',
};

export function buttonClass(variant: ButtonVariant = 'primary', extra?: string) {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition duration-200 active:scale-[0.98]',
    'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60',
    'disabled:cursor-not-allowed disabled:opacity-60',
    buttonVariants[variant],
    extra,
  );
}

export function Button({
  variant = 'primary',
  loading,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; loading?: boolean }) {
  return (
    <button className={buttonClass(variant, className)} disabled={loading || props.disabled} {...props}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function Spinner({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cx('inline-block animate-spin rounded-full border-2 border-current border-r-transparent', className)}
    />
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('glass rounded-[28px] p-6', className)}>{children}</div>;
}

export function Field({
  label,
  error,
  hint,
  prefix,
  id,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  prefix?: string;
  id: string;
  ref?: Ref<HTMLInputElement>;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div
        className={cx(
          'flex items-center rounded-2xl bg-white/90 ring-1 transition focus-within:ring-4',
          error ? 'ring-rose-300 focus-within:ring-rose-200' : 'ring-brand-100 focus-within:ring-brand-200',
        )}
      >
        {prefix && <span className="pl-4 text-sm font-semibold text-ink/60">{prefix}</span>}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className="w-full rounded-2xl bg-transparent px-4 py-3 text-ink outline-none placeholder:text-ink/35"
          {...props}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink/55">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error) {
    return (
      <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-600">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink/55">
      {hint}
    </p>
  ) : null;
}

const controlRing = (error?: string) =>
  cx(
    'w-full rounded-2xl bg-white/90 px-4 py-3 text-ink outline-none ring-1 transition placeholder:text-ink/35 focus:ring-4',
    error ? 'ring-rose-300 focus:ring-rose-200' : 'ring-brand-100 focus:ring-brand-200',
  );

export function TextArea({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string; hint?: ReactNode; id: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cx(controlRing(error), 'min-h-32 resize-y')}
        {...props}
      />
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

export function Select({
  label,
  error,
  hint,
  id,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; hint?: ReactNode; id: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cx(controlRing(error), 'appearance-none bg-[length:14px] bg-[right_1rem_center] bg-no-repeat pr-10')}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%236d28d9'%3E%3Cpath d='M5.5 7.5 10 12l4.5-4.5'/%3E%3C/svg%3E\")",
        }}
        {...props}
      >
        {children}
      </select>
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

/** A toggle chip for multi-select lists (niches, languages). */
export function Chip({
  selected,
  disabled,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled && !selected}
      onClick={onClick}
      className={cx(
        'rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60',
        'disabled:cursor-not-allowed disabled:opacity-45',
        selected
          ? 'bg-linear-to-r from-brand-600 to-brand-500 text-white ring-transparent'
          : 'bg-white/80 text-ink/80 ring-brand-100 hover:bg-white hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-2.5 w-full overflow-hidden rounded-full bg-brand-100"
    >
      <div className="h-full rounded-full bg-linear-to-r from-brand-600 to-brand-400 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'info' | 'success'; children: ReactNode }) {
  const tones = {
    error: 'bg-rose-50 text-rose-700 ring-rose-200',
    info: 'bg-brand-50 text-brand-800 ring-brand-200',
    success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('rounded-2xl px-4 py-3 text-sm ring-1', tones[tone])}>
      {children}
    </div>
  );
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100',
        className,
      )}
    >
      {children}
    </span>
  );
}

export { cx };
