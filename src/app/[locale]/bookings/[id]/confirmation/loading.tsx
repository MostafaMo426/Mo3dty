// Loading skeleton for /bookings/[id]/confirmation: a centered state
// card placeholder.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/booking/booking.module.css';

export default function Loading() {
  return (
    <div className={styles.page} aria-busy="true">
      <div className={styles.flowCard}>
        <Skeleton variant="text" lines={1} width="40%" />
        <Skeleton variant="text" lines={2} />
        <Skeleton variant="box" height="3rem" width="12rem" />
      </div>
    </div>
  );
}
