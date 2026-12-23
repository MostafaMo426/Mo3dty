// Not-found inside a locale: missing listings and unmatched in-locale
// paths land here, inside the localized shell. The locale comes from the
// route params via useParams, which is URL data — it must sit inside
// Suspense so the boundary can prerender (Next 16 cacheComponents).
'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { EmptyState } from '@/components/feedback';
import styles from '@/features/market/market.module.css';

function NotFoundContent() {
  const params = useParams();
  const locale: Locale = params.locale === 'en' ? 'en' : 'ar';
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  return (
    <EmptyState
      title={t('notFound.title')}
      description={t('notFound.desc')}
      action={
        <Link className={`${styles.ctaLink} lift-hover`} href={pathForLocale('/', locale)}>
          {t('notFound.action')}
        </Link>
      }
    />
  );
}

export default function NotFound() {
  return (
    <Suspense fallback={null}>
      <NotFoundContent />
    </Suspense>
  );
}
