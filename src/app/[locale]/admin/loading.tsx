// Loading skeleton for /admin: section-nav chips and a stat-card grid,
// matching the overview's real layout.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/admin/admin.module.css';

export default function Loading() {
  return (
    <div className={styles.page} aria-busy="true">
      <div className={styles.sectionNavList}>
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} variant="box" height="2.5rem" width="7rem" />
        ))}
      </div>
      <Skeleton variant="text" lines={1} width="30%" />
      <div className={styles.statGrid}>
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} variant="box" height="6rem" />
        ))}
      </div>
    </div>
  );
}
