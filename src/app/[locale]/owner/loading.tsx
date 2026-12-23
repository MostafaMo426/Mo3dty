// Loading skeleton for /owner: stat cards, a listing-card grid and a
// bookings grid, matching the dashboard's real layout.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/owner/owner.module.css';

export default function Loading() {
  return (
    <div className={styles.page} aria-busy="true">
      <Skeleton variant="text" lines={1} width="30%" />
      <div className={styles.earningsGrid}>
        <Skeleton variant="box" height="6rem" />
        <Skeleton variant="box" height="6rem" />
      </div>
      <Skeleton variant="text" lines={1} width="25%" />
      <div className={styles.cardGrid}>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} variant="box" height="9rem" />
        ))}
      </div>
      <Skeleton variant="text" lines={1} width="25%" />
      <div className={styles.cardGrid}>
        {Array.from({ length: 2 }, (_, i) => (
          <Skeleton key={i} variant="box" height="9rem" />
        ))}
      </div>
    </div>
  );
}
