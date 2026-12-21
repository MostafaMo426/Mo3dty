// Tooltip: pure CSS — the label lives in a bubble that is visibility-hidden
// (out of the accessibility tree) until hover or keyboard focus, then
// describedby links the trigger to it. No JavaScript state.
'use client';

import { cloneElement, isValidElement, useId } from 'react';
import type { HTMLAttributes, ReactElement, ReactNode } from 'react';
import styles from './tooltip.module.css';

export interface TooltipProps extends HTMLAttributes<HTMLSpanElement> {
  content: string;
  children: ReactNode;
}

export function Tooltip({ content, className, children, ...rest }: TooltipProps) {
  const bubbleId = useId();
  const trigger = isValidElement(children)
    ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, {
        'aria-describedby': bubbleId,
      })
    : children;
  return (
    <span
      className={[styles.wrap, className].filter(Boolean).join(' ')}
      data-tooltip={content}
      {...rest}
    >
      {trigger}
      <span className={styles.bubble} id={bubbleId} role="tooltip">
        {content}
      </span>
    </span>
  );
}
