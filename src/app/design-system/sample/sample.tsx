// The sampler: one compact slice of the design system — buttons, fields,
// badges, table, card, pagination — so the breakpoint frames show real
// components reflowing, including the table's card mode under 768px.
'use client';

import { useSearchParams } from 'next/navigation';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Input } from '@/components/fields';
import { Pagination } from '@/components/pagination';
import { Table } from '@/components/table';
import type { TableColumn } from '@/components/table';
import styles from './sample.module.css';

export function Sample() {
  const params = useSearchParams();
  const dir = params.get('dir') === 'ltr' ? 'ltr' : 'rtl';
  const locale: Locale = params.get('locale') === 'en' ? 'en' : 'ar';
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);

  const columns: TableColumn[] = [
    { key: 'name', label: t('ds.colName') },
    { key: 'status', label: t('ds.colStatus') },
    { key: 'price', label: t('ds.colPrice') },
  ];
  const rows = [
    [t('ds.rowExcavator'), <Badge key="b" tone="success">{t('ds.approved')}</Badge>, t('ds.priceDay')],
    [t('ds.rowCrane'), <Badge key="b" tone="warning">{t('ds.pending')}</Badge>, t('ds.priceHour')],
    [t('ds.rowCrane'), <Badge key="b" tone="info">{t('ds.info')}</Badge>, t('ds.priceDay')],
  ];

  return (
    <div dir={dir} lang={locale} className={styles.sample}>
      <div className={styles.row}>
        <Button>{t('ds.primary')}</Button>
        <Button variant="secondary">{t('ds.secondary')}</Button>
        <Button variant="ghost">{t('ds.ghost')}</Button>
        <Button disabled>{t('ds.disabled')}</Button>
      </div>
      <Input label={t('ds.inputLabel')} placeholder={t('ds.inputPlaceholder')} />
      <div className={styles.row}>
        <Badge>{t('ds.neutral')}</Badge>
        <Badge tone="success">{t('ds.success')}</Badge>
        <Badge tone="warning">{t('ds.warning')}</Badge>
        <Badge tone="danger">{t('ds.danger')}</Badge>
        <Badge tone="info">{t('ds.info')}</Badge>
      </div>
      <Card heading={t('ds.cardTitle')}>
        <p>{t('ds.cardBody')}</p>
      </Card>
      <Table columns={columns} rows={rows} emptyLabel={t('ds.tableEmpty')} />
      <Pagination
        page={1}
        totalPages={20}
        onPageChange={() => {}}
        previousLabel={t('ds.prev')}
        nextLabel={t('ds.next')}
        label={t('ds.paginationLabel')}
      />
    </div>
  );
}
