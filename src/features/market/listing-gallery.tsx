// ListingGallery: the detail page photo strip — one main photo with
// thumbnails below. With no photos it shows an honest placeholder, never
// a stock image. Client component for thumbnail selection.
'use client';

import { useState } from 'react';
import type { ListingPhoto } from '@/domain/types/listing';
import styles from './market.module.css';

export interface ListingGalleryLabels {
  empty: string;
  /** Accessible names for prev/next thumbnail buttons. */
  photo: string;
}

export interface ListingGalleryProps {
  photos: ListingPhoto[];
  labels: ListingGalleryLabels;
}

export function ListingGallery({ photos, labels }: ListingGalleryProps) {
  const [active, setActive] = useState(0);
  const current = photos[Math.min(active, photos.length - 1)];

  if (photos.length === 0) {
    return <div className={styles.galleryEmpty} role="img" aria-label={labels.empty} />;
  }

  return (
    <div>
      <div className={styles.galleryFrame}>
        {/* eslint-disable-next-line @next/next/no-img-element -- user uploads;
            next/image needs remotePatterns per host. */}
        <img className={`${styles.galleryMain} scroll-photo`} src={current.url} alt="" />
      </div>
      {photos.length > 1 ? (
        <div className={styles.thumbs} role="group" aria-label={labels.photo}>
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              className={styles.thumbBtn}
              data-active={index === active}
              onClick={() => setActive(index)}
              aria-label={`${labels.photo} ${index + 1}`}
              aria-pressed={index === active}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="" className={styles.thumbImg} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
