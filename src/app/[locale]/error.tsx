// Error boundary for the landing page: honest failure with a retry that
// re-fetches the segment. Locale comes from the route params — error
// boundaries do not receive page props.
'use client';

import { useParams } from 'next/navigation';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { ErrorState } from '@/components/feedback';

export default function Error({ retry }: { error: Error; retry: () => void }) {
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
