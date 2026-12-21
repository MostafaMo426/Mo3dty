// EmptyState and ErrorState: the two honest faces of a screen with nothing
// to show or something that failed. Strings and actions arrive via props.
import type { ReactNode } from 'react';
import { Button } from './button';
import styles from './feedback.module.css';

export interface EmptyStateProps {
  title: string;
  description?: string;
  /** Optional call to action, e.g. a Button element passed by the screen. */
  action?: ReactNode;
  /** Decorative mark slot; the brand mark lands here in task 1.6. */
  mark?: ReactNode;
}

export function EmptyState({ title, description, action, mark }: EmptyStateProps) {
  return (
    <div className={styles.state} role="status">
      {mark ? <div className={styles.mark}>{mark}</div> : null}
      <h2 className={styles.stateTitle}>{title}</h2>
      {description ? <p className={styles.stateDesc}>{description}</p> : null}
      {action ? <div className={styles.stateAction}>{action}</div> : null}
    </div>
  );
}

export interface ErrorStateProps {
  title: string;
  message?: string;
  retryLabel: string;
  onRetry?: () => void;
}

export function ErrorState({ title, message, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.state} role="alert">
      <h2 className={styles.stateTitle}>{title}</h2>
      {message ? <p className={styles.stateDesc}>{message}</p> : null}
      {onRetry ? (
        <div className={styles.stateAction}>
          <Button variant="secondary" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
