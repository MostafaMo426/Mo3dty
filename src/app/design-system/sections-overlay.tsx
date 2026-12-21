// Gallery section: Dialog and bottom Sheet openers, plus the Toast viewport.
'use client';

import { useState } from 'react';
import { translate } from '@/lib/i18n';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Sheet } from '@/components/sheet';
import { ToastViewport } from '@/components/toast';
import styles from './gallery.module.css';

export function OverlaySection({ locale }: { locale: 'ar' | 'en' }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  return (
    <section className={styles.section}>
      <h2>{t('ds.overlays')}</h2>
      <div className={styles.row}>
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
          {t('ds.openDialog')}
        </Button>
        <Button variant="secondary" onClick={() => setSheetOpen(true)}>
          {t('ds.openSheet')}
        </Button>
        <ToastViewport
          showLabel={t('ds.toastShow')}
          dismissLabel={t('ds.dismiss')}
          message={t('ds.toastMessage')}
        />
      </div>
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={t('ds.dialogTitle')}
        closeLabel={t('ds.close')}
      >
        <p>{t('ds.dialogBody')}</p>
      </Dialog>
      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={t('ds.sheetTitle')}
        closeLabel={t('ds.close')}
      >
        <p>{t('ds.sheetBody')}</p>
      </Sheet>
    </section>
  );
}
