// VerificationWall: the one wall a stopped account meets instead of an
// action. It names the exact document that is missing, expired, rejected
// or waiting, shows the reviewer's reason when there is one, and offers
// the button that opens the document step. Shared by the booking flow
// (in front of payment) and any future money route — strings arrive via
// props so it stays free of i18n and feature internals.
import Link from 'next/link';
import buttonStyles from './button.module.css';
import styles from './verification-wall.module.css';

export interface VerificationWallLabels {
  title: string;
  /** Sentence naming the blocking document, e.g. "National ID". */
  documentName: string;
  /** Reason phrase: missing / waiting / rejected / expired. */
  reason: string;
  /** The reviewer's rejection reason, shown only when present. */
  rejectionDetail?: string;
  cta: string;
  href: string;
}

export function VerificationWall({ labels }: { labels: VerificationWallLabels }) {
  return (
    <section className={styles.wall} aria-labelledby="verification-wall-title">
      <h2 id="verification-wall-title" className={styles.title}>
        {labels.title}
      </h2>
      <p className={styles.body}>
        <strong>{labels.documentName}</strong> — {labels.reason}
      </p>
      {labels.rejectionDetail ? (
        <p className={styles.detail} role="note">
          {labels.rejectionDetail}
        </p>
      ) : null}
      {/* One element that is both the link and the primary button —
          no button nested inside an anchor. */}
      <div className={styles.actions}>
        <Link
          className={`${buttonStyles.button} ${buttonStyles.primary} ${styles.cta}`}
          href={labels.href}
        >
          {labels.cta}
        </Link>
      </div>
    </section>
  );
}
