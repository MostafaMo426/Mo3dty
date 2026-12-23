// Loading skeleton for /admin/[section]: nav chips, a title and a
// filter row plus table rows, matching the section layout.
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
      <div className={styles.filters}>
        <Skeleton variant="box" height="4rem" />
        <Skeleton variant="box" height="4rem" width="12rem" />
      </div>
      <Skeleton variant="box" height="16rem" />
    </div>
  );
}
