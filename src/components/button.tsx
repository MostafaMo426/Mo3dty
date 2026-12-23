// Button: primary (the only large yellow fill, near-black label), secondary,
// ghost. Owns hover, focus-visible, pressed, disabled and loading states.
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <button
      type="button"
      className={[
        styles.button,
        styles[variant],
        inactive ? null : 'lift-hover',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      disabled={inactive}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
