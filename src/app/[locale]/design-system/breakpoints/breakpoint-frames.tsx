// BreakpointFrames: four scaled iframe "devices" — the frame's layout
// viewport is the breakpoint width, CSS transform shrinks it to fit.
// A direction toggle rewrites the iframe src so each sample reloads in
// the chosen direction and locale.
'use client';

import { useEffect, useRef, useState } from 'react';
import { translate } from '@/lib/i18n';
import { Button } from '@/components/button';
import styles from './breakpoint-frames.module.css';

const WIDTHS = [320, 768, 1280, 3840] as const;
const FRAME_HEIGHT = 620;
const LABEL_KEYS = { 320: 'ds.bp320', 768: 'ds.bp768', 1280: 'ds.bp1280', 3840: 'ds.bp3840' } as const;

function Frame({
  width,
  src,
  label,
}: {
  width: number;
  src: string;
  label: string;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const update = () => setScale(shell.clientWidth / width);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(shell);
    return () => observer.disconnect();
  }, [width]);

  return (
    <figure className={styles.frame}>
      <figcaption className={styles.caption}>{label}</figcaption>
      <div ref={shellRef} className={styles.shell} style={{ height: FRAME_HEIGHT * scale }}>
        <iframe
          src={src}
          title={label}
          className={styles.iframe}
          style={{
            width,
            height: FRAME_HEIGHT,
            transform: `scale(${scale})`,
          }}
        />
      </div>
    </figure>
  );
}

export function BreakpointFrames({
  initialDirection = 'rtl',
}: {
  initialDirection?: 'rtl' | 'ltr';
}) {
  const [direction, setDirection] = useState<'rtl' | 'ltr'>(initialDirection);
  const locale = direction === 'rtl' ? 'ar' : 'en';
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  // Frames load the sample under the matching locale prefix so the shell
  // chrome (header, footer) speaks the same language as the demo.
  const src = `${locale === 'en' ? '/en' : ''}/design-system/sample?dir=${direction}&locale=${locale}`;

  return (
    <main className={styles.page}>
      <div className={styles.head}>
        <div>
          <h1>{t('ds.breakpoints')}</h1>
          <p className={styles.subtitle}>{t('ds.breakpointsDesc')}</p>
        </div>
        <div className={styles.row} role="group" aria-label={t('ds.direction')}>
          <Button
            variant={direction === 'rtl' ? 'primary' : 'ghost'}
            onClick={() => setDirection('rtl')}
            aria-pressed={direction === 'rtl'}
          >
            {t('ds.rtl')}
          </Button>
          <Button
            variant={direction === 'ltr' ? 'primary' : 'ghost'}
            onClick={() => setDirection('ltr')}
            aria-pressed={direction === 'ltr'}
          >
            {t('ds.ltr')}
          </Button>
        </div>
      </div>
      <div className={styles.frames}>
        {WIDTHS.map((width) => (
          <Frame key={width} width={width} src={src} label={t(LABEL_KEYS[width])} />
        ))}
      </div>
    </main>
  );
}
