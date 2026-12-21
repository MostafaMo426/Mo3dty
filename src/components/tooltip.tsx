// Tooltip: pure CSS — the label rides in data-tooltip and shows on hover
// and on keyboard focus, so it needs no JavaScript and no state.
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './tooltip.module.css';

export interface TooltipProps extends HTMLAttributes<HTMLSpanElement> {
  content: string;
  children: ReactNode;
}

export function Tooltip({ content, className, children, ...rest }: TooltipProps) {
  return (
    <span
      className={[styles.wrap, className].filter(Boolean).join(' ')}
      data-tooltip={content}
      {...rest}
    >
      {children}
      <span className={styles.bubble} role="tooltip">
        {content}
      </span>
    </span>
  );
}
