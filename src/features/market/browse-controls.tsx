// BrowseControls: the filter bar on /listings — category select, city
// input and sort select. Changes stay local until Apply; the sort select
// also applies immediately because re-sorting the same result set is the
// expected behaviour. Navigation goes through the locale-aware path so an
// English visitor stays under /en.
'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ListingSort } from '@/domain/rules/listing-search';
import type { Locale } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { Button } from '@/components/button';
import styles from './market.module.css';

export interface BrowseTypeOption {
  slug: string;
  name: string;
}

export interface BrowseControlsLabels {
  category: string;
  allCategories: string;
  city: string;
  cityPlaceholder: string;
  sort: string;
  sortOptions: Record<ListingSort, string>;
  apply: string;
}

export interface BrowseControlsProps {
  locale: Locale;
  typeSlug?: string;
  city?: string;
  sort: ListingSort;
  types: BrowseTypeOption[];
  labels: BrowseControlsLabels;
}

export function BrowseControls({
  locale,
  typeSlug,
  city,
  sort,
  types,
  labels,
}: BrowseControlsProps) {
  const router = useRouter();
  const [type, setType] = useState(typeSlug ?? '');
  const [cityValue, setCityValue] = useState(city ?? '');
  const [sortValue, setSortValue] = useState<ListingSort>(sort);

  const apply = (next: { type?: string; city?: string; sort?: ListingSort }) => {
    const params = new URLSearchParams();
    const t = next.type ?? type;
    const c = next.city ?? cityValue;
    const s = next.sort ?? sortValue;
    if (t) params.set('type', t);
    if (c.trim()) params.set('city', c.trim());
    if (s !== 'newest') params.set('sort', s);
    const query = params.toString();
    router.push(`${pathForLocale('/listings', locale)}${query ? `?${query}` : ''}`);
  };

  return (
    <div className={styles.controls} role="search">
      <label className={styles.control}>
        <span className={styles.controlLabel}>{labels.category}</span>
        <select
          className={styles.controlInput}
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            apply({ type: e.target.value });
          }}
        >
          <option value="">{labels.allCategories}</option>
          {types.map((option) => (
            <option key={option.slug} value={option.slug}>
              {option.name}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.control}>
        <span className={styles.controlLabel}>{labels.city}</span>
        <input
          className={styles.controlInput}
          type="search"
          value={cityValue}
          placeholder={labels.cityPlaceholder}
          onChange={(e) => setCityValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') apply({});
          }}
        />
      </label>
      <label className={styles.control}>
        <span className={styles.controlLabel}>{labels.sort}</span>
        <select
          className={styles.controlInput}
          value={sortValue}
          onChange={(e) => {
            const next = e.target.value as ListingSort;
            setSortValue(next);
            apply({ sort: next });
          }}
        >
          {(Object.keys(labels.sortOptions) as ListingSort[]).map((key) => (
            <option key={key} value={key}>
              {labels.sortOptions[key]}
            </option>
          ))}
        </select>
      </label>
      <Button variant="secondary" onClick={() => apply({})}>
        {labels.apply}
      </Button>
    </div>
  );
}
