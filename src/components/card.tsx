// Card: a raised surface with optional header and footer regions.
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './card.module.css';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  heading?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export function Card({ heading, actions, className, children, ...rest }: CardProps) {
  return (
    <section className={[styles.card, className].filter(Boolean).join(' ')} {...rest}>
      {heading || actions ? (
        <header className={styles.header}>
          <h2 className={styles.title}>{heading}</h2>
          <div className={styles.actions}>{actions}</div>
        </header>
      ) : null}
      <div className={styles.body}>{children}</div>
    </section>
  );
}
