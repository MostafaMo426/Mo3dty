// Loading skeleton for the landing page: hero lines, owner strip and two
// card grids, matching the real layout so nothing jumps on load.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/market/market.module.css';

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <section className={styles.hero}>
        <Skeleton variant="text" lines={1} width="70%" />
        <Skeleton variant="text" lines={2} />
        <Skeleton variant="box" height="3rem" width="12rem" />
      </section>
      <Skeleton variant="box" height="7rem" />
      <Skeleton variant="text" lines={1} width="30%" />
      <div className={styles.grid}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant="box" height="14rem" />
        ))}
      </div>
    </div>
  );
}
