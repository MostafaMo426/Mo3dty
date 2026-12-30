// Error boundary for /listings: same honest failure + retry pattern as the
// landing boundary; the grid area shows the error instead of stale cards.
'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import { useParams } from 'next/navigation';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { ErrorState } from '@/components/feedback';

export default function Error({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  const params = useParams();
  const locale: Locale = params.locale === 'en' ? 'en' : 'ar';
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  return (
    <ErrorState
      title={t('error.title')}
      message={t('error.message')}
      retryLabel={t('error.retry')}
      onRetry={retry}
    />
  );
}
