// Loading skeleton for /owner/bookings/[id]: header line plus a grid of
// detail cards and a payout list, matching the real layout.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/owner/owner.module.css';

export default function Loading() {
  return (
    <div className={styles.page} aria-busy="true">
      <Skeleton variant="text" lines={1} width="40%" />
      <div className={styles.detailGrid}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant="box" height="10rem" />
        ))}
      </div>
      <Skeleton variant="text" lines={1} width="25%" />
      <Skeleton variant="box" height="8rem" />
    </div>
  );
}
