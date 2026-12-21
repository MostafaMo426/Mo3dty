// Toast: a transient status message plus a ToastViewport that stacks them.
// The viewport owns timing; the item is presentational (role="status").
'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from './button';
import styles from './toast.module.css';

const TOAST_TTL_MS = 4000;

export interface ToastProps {
  children: ReactNode;
  tone?: 'info' | 'success' | 'danger';
  onDismiss?: () => void;
  dismissLabel?: string;
}

export function Toast({ children, tone = 'info', onDismiss, dismissLabel }: ToastProps) {
  return (
    <div className={[styles.toast, styles[tone]].join(' ')} role="status">
      <span className={styles.message}>{children}</span>
      {onDismiss ? (
        <Button variant="ghost" onClick={onDismiss} aria-label={dismissLabel}>
          {dismissLabel}
        </Button>
      ) : null}
    </div>
  );
}

export interface ToastItem {
  id: number;
  message: string;
}

export interface ToastViewportProps {
  showLabel: string;
  dismissLabel: string;
  /** Message shown on each toast; arrives via props, never hardcoded. */
  message: string;
}

/** Demo viewport: pushes one toast, auto-dismisses, allows manual dismiss. */
export function ToastViewport({ showLabel, dismissLabel, message }: ToastViewportProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [nextId, setNextId] = useState(1);

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  function push() {
    const id = nextId;
    setNextId(id + 1);
    setItems((current) => [...current, { id, message }]);
  }

  return (
    <div className={styles.viewport}>
      <Button variant="secondary" onClick={push}>
        {showLabel}
      </Button>
      <div className={styles.stack} aria-live="polite">
        {items.map((item) => (
          <ToastAuto
            key={item.id}
            id={item.id}
            message={item.message}
            onDismiss={dismiss}
            dismissLabel={dismissLabel}
          />
        ))}
      </div>
    </div>
  );
}

function ToastAuto({
  id,
  message,
  onDismiss,
  dismissLabel,
}: {
  id: number;
  message: string;
  onDismiss: (id: number) => void;
  dismissLabel: string;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), TOAST_TTL_MS);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);
  return (
    <Toast onDismiss={() => onDismiss(id)} dismissLabel={dismissLabel}>
      {message}
    </Toast>
  );
}
