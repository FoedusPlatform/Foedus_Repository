import type {
  ButtonHTMLAttributes,
} from 'react';

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
}

export function Button({
  children,
  loading = false,
  loadingText = 'Procesando...',
  disabled,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        flex w-full items-center justify-center
        gap-2 rounded-lg bg-blue-600
        px-4 py-3 text-sm font-semibold
        text-white transition
        hover:bg-blue-700
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-blue-600
        disabled:opacity-60
        ${className}
      `}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="
            h-4 w-4 animate-spin rounded-full
            border-2 border-white/40
            border-t-white
          "
        />
      )}

      {loading ? loadingText : children}
    </button>
  );
}