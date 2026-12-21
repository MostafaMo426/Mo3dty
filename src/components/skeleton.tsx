// Skeleton: loading placeholders in token colours. The visual (surface,
// pulse) comes from the shared .skeleton class in globals.css; this file
// only composes text lines or an explicitly sized box.
import styles from './skeleton.module.css';

export interface SkeletonProps {
  variant?: 'text' | 'box';
  lines?: number;
  width?: string;
  height?: string;
  className?: string;
}

export function Skeleton({ variant = 'text', lines = 3, width, height, className }: SkeletonProps) {
  if (variant === 'box') {
    return (
      <div
        className={['skeleton', className].filter(Boolean).join(' ')}
        style={{ width: width ?? '100%', height: height ?? '8rem' }}
        aria-hidden="true"
      />
    );
  }
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className={[
            'skeleton',
            styles.line,
            index === lines - 1 ? styles.lastLine : '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={index === lines - 1 && width ? { width } : undefined}
        />
      ))}
    </div>
  );
}
