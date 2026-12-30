// Global error boundary: catches a throw inside the root layout itself,
// where the locale layout and the message catalog may be unavailable.
// It therefore carries its own <html>/<body>, its own copy of the global
// styles (the root layout's are not loaded), the theme boot script, and
// short bilingual strings written inline — never the catalog. Same
// branded look as the segment error boundaries: page tokens, a retry
// that re-renders the segment, and the error reported to Sentry once.
'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import { APP_NAME } from '@/lib/app-name';
import { THEME_BOOT_SCRIPT } from '@/lib/theme-boot-script';
import './globals.css';

export default function GlobalError({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>
        {/* Same pre-paint theme resolution as the root layout. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <main
          style={{
            minHeight: '100dvh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-4)',
            padding: 'var(--space-6)',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              margin: 0,
              fontWeight: 700,
              fontSize: 'var(--text-lg)',
              color: 'var(--color-text)',
            }}
          >
            {APP_NAME}
          </p>
          <h1
            style={{
              margin: 0,
              fontSize: 'var(--text-2xl)',
              color: 'var(--color-text)',
            }}
          >
            حدث خطأ ما — Something went wrong
          </h1>
          <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
            تعذّر تحميل الصفحة. حاول مرة أخرى.
            <br />
            The page could not be loaded. Please try again.
          </p>
          <button
            type="button"
            onClick={retry}
            style={{
              marginTop: 'var(--space-2)',
              padding: 'var(--space-3) var(--space-6)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-yellow)',
              color: 'var(--color-on-yellow)',
              font: 'inherit',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            إعادة المحاولة — Try again
          </button>
        </main>
      </body>
    </html>
  );
}
