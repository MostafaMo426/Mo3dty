// Gallery section: Badge tones, Card, Table (with its real empty state)
// and the Pagination control.
'use client';

import { useState } from 'react';
import { translate } from '@/lib/i18n';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Pagination } from '@/components/pagination';
import { Table } from '@/components/table';
import type { TableColumn } from '@/components/table';
import styles from './gallery.module.css';

export function DataSection({ locale }: { locale: 'ar' | 'en' }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const [page, setPage] = useState(1);
  const columns: TableColumn[] = [
    { key: 'name', label: t('ds.colName') },
    { key: 'status', label: t('ds.colStatus') },
    { key: 'price', label: t('ds.colPrice') },
  ];
  const rows = [
    [t('ds.rowExcavator'), <Badge key="b" tone="success">{t('ds.approved')}</Badge>, t('ds.priceDay')],
    [t('ds.rowCrane'), <Badge key="b" tone="warning">{t('ds.pending')}</Badge>, t('ds.priceHour')],
  ];
  return (
    <section className={styles.section}>
      <h2>{t('ds.dataDisplay')}</h2>
      <div className={styles.row}>
        <Badge>{t('ds.neutral')}</Badge>
        <Badge tone="success">{t('ds.success')}</Badge>
        <Badge tone="warning">{t('ds.warning')}</Badge>
        <Badge tone="danger">{t('ds.danger')}</Badge>
        <Badge tone="info">{t('ds.info')}</Badge>
      </div>
      <Card heading={t('ds.cardTitle')} actions={<Button variant="ghost">{t('ds.cardAction')}</Button>}>
        <p>{t('ds.cardBody')}</p>
      </Card>
      <Table
        columns={columns}
        rows={rows}
        caption={t('ds.tableCaption')}
        emptyLabel={t('ds.tableEmpty')}
      />
      <Table
        columns={columns}
        rows={[]}
        caption={t('ds.tableEmptyCaption')}
        emptyLabel={t('ds.tableEmpty')}
      />
      <Table
        columns={columns}
        rows={[]}
        caption={t('ds.tableErrorCaption')}
        emptyLabel={t('ds.tableEmpty')}
        error={{
          message: t('ds.errorMsg'),
          retryLabel: t('ds.retry'),
          onRetry: () => setPage(1),
        }}
      />
      <Pagination
        page={page}
        totalPages={20}
        onPageChange={setPage}
        previousLabel={t('ds.prev')}
        nextLabel={t('ds.next')}
        label={t('ds.paginationLabel')}
      />
    </section>
  );
}
