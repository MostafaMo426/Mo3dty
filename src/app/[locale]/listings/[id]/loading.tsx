// Loading skeleton for /listings/[id]: gallery block beside a side
// column of price, owner, calendar and CTA placeholders.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/market/market.module.css';

export default function Loading() {
  return (
    <div aria-busy="true">
      <Skeleton variant="text" lines={1} width="25%" />
      <Skeleton variant="text" lines={1} width="50%" />
      <div className={styles.detailGrid}>
        <div className={styles.mainCol}>
          <Skeleton variant="box" height="22rem" />
          <Skeleton variant="box" height="10rem" />
          <Skeleton variant="box" height="10rem" />
        </div>
        <div className={styles.sideCol}>
          <Skeleton variant="box" height="9rem" />
          <Skeleton variant="box" height="7rem" />
          <Skeleton variant="box" height="18rem" />
          <Skeleton variant="box" height="3rem" />
        </div>
      </div>
    </div>
  );
}
