// PhotoSlots: the listing form's six photo slots. The grid always shows
// six boxes so the limit is visible before it bites; picking more files
// than there are free slots refuses the extras and says why.
'use client';

import { useRef, useState } from 'react';
import { LISTING_PHOTO_LIMIT } from '@/domain/rules/listing-draft';
import { Button } from '@/components/button';
import styles from '../owner.module.css';

export interface PhotoEntry {
  file: File;
  /** Object URL for the preview; the owner revokes it on remove. */
  previewUrl: string;
}

export interface PhotoSlotsLabels {
  add: string;
  remove: string;
  limit: string;
  count: string;
}

export function PhotoSlots({
  photos,
  onChange,
  labels,
}: {
  photos: PhotoEntry[];
  onChange: (photos: PhotoEntry[]) => void;
  labels: PhotoSlotsLabels;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [refused, setRefused] = useState(false);
  const free = LISTING_PHOTO_LIMIT - photos.length;

  function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    setRefused(files.length > free);
    const accepted = files.slice(0, Math.max(free, 0)).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    if (accepted.length > 0) onChange([...photos, ...accepted]);
    if (inputRef.current) inputRef.current.value = '';
  }

  function remove(index: number) {
    const next = photos.filter((_, i) => i !== index);
    URL.revokeObjectURL(photos[index].previewUrl);
    onChange(next);
  }

  return (
    <div className={styles.photoGrid}>
      {Array.from({ length: LISTING_PHOTO_LIMIT }, (_, index) => {
        const photo = photos[index];
        return (
          <div key={index} className={styles.photoSlot}>
            {photo ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element --
                    object URLs cannot go through next/image */}
                <img src={photo.previewUrl} alt="" />
                <Button
                  variant="secondary"
                  className={styles.photoRemove}
                  onClick={() => remove(index)}
                  aria-label={`${labels.remove} ${index + 1}`}
                >
                  ×
                </Button>
              </>
            ) : (
              <button
                type="button"
                className={styles.photoEmpty}
                onClick={() => inputRef.current?.click()}
                disabled={free === 0}
              >
                + {labels.add}
              </button>
            )}
          </div>
        );
      })}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => handleFiles(event.target.files)}
      />
      <p className={styles.photoCount}>
        {labels.count.replace('{count}', String(photos.length)).replace('{max}', String(LISTING_PHOTO_LIMIT))}
      </p>
      {refused ? (
        <p className={styles.issues} role="alert">
          {labels.limit.replace('{max}', String(LISTING_PHOTO_LIMIT))}
        </p>
      ) : null}
    </div>
  );
}
