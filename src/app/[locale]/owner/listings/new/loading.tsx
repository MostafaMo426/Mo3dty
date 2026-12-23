// Loading skeleton for /owner/listings/new: a stack of form-section
// placeholders matching the real form layout.
import { Skeleton } from '@/components/skeleton';
import styles from '@/features/owner/owner.module.css';

export default function Loading() {
  return (
    <div className={styles.page} aria-busy="true">
      <Skeleton variant="text" lines={1} width="30%" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className={styles.formSection}>
          <Skeleton variant="text" lines={1} width="35%" />
          <Skeleton variant="box" height="4rem" />
        </div>
      ))}
    </div>
  );
}
