// Loading skeleton for /listings/[id]/book: step pills plus a form-card
// placeholder matching the wizard's first step.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/booking/booking.module.css';

export default function Loading() {
  return (
    <div className={styles.page} aria-busy="true">
      <Skeleton variant="text" lines={1} width="30%" />
      <div className={styles.steps}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant="box" height="2rem" width="6rem" />
        ))}
      </div>
      <div className={styles.flowCard}>
        <Skeleton variant="text" lines={1} width="35%" />
        <Skeleton variant="box" height="4rem" />
        <Skeleton variant="box" height="4rem" />
        <Skeleton variant="box" height="3rem" width="10rem" />
      </div>
    </div>
  );
}
