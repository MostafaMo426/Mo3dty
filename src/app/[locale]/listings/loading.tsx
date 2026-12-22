// Loading skeleton for /listings: filter bar plus a grid of card
// placeholders, matching the real layout.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/market/market.module.css';

export default function Loading() {
  return (
    <div aria-busy="true">
      <Skeleton variant="text" lines={1} width="40%" />
      <div className={styles.controls}>
        <Skeleton variant="box" height="3.5rem" />
        <Skeleton variant="box" height="3.5rem" />
        <Skeleton variant="box" height="3.5rem" />
      </div>
      <div className={styles.grid}>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} variant="box" height="16rem" />
        ))}
      </div>
    </div>
  );
}
