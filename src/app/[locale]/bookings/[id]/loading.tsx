// Loading skeleton for /bookings/[id]: header line plus detail cards and
// a cancel-section placeholder, matching the real layout.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/booking/booking.module.css';

export default function Loading() {
  return (
    <div className={styles.page} aria-busy="true">
      <Skeleton variant="text" lines={1} width="35%" />
      <div className={styles.detailGrid}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant="box" height="10rem" />
        ))}
      </div>
      <Skeleton variant="box" height="8rem" />
    </div>
  );
}
