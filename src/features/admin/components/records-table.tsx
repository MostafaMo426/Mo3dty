// RecordsTable: the one read surface every admin section uses — a search
// box, an optional status/type filter, the shared Table, and a row action
// that opens a Sheet with the record's full detail. Rows arrive as plain
// props; filtering happens in the browser over already-loaded data.
'use client';

import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/feedback';
import { Sheet } from '@/components/sheet';
import { Table } from '@/components/table';
import { Input } from '@/components/fields';
import styles from '../admin.module.css';

export interface AdminRow {
  id: string;
  /** Text the search box matches against (already localized where needed). */
  searchText: string;
  /** Value the filter select matches; undefined rows never hide on filter. */
  filterValue?: string;
  /** Table cells in column order. */
  cells: ReactNode[];
  /** Sheet title and the label/value pairs shown inside it. */
  detailTitle: string;
  detail: { label: string; value: ReactNode }[];
}

export interface RecordsTableLabels {
  searchLabel: string;
  searchPlaceholder: string;
  filterLabel: string;
  filterAll: string;
  detailsOpen: string;
  detailsClose: string;
  emptyTitle: string;
  emptyDescription?: string;
  noMatches: string;
}

export interface RecordsTableProps {
  columns: { key: string; label: string }[];
  rows: AdminRow[];
  /** Filter options; omit the prop entirely for sections without a filter. */
  filterOptions?: { value: string; label: string }[];
  labels: RecordsTableLabels;
}

export function RecordsTable({
  columns,
  rows,
  filterOptions,
  labels,
}: RecordsTableProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [openRow, setOpenRow] = useState<AdminRow | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter && row.filterValue !== filter) return false;
      if (q && !row.searchText.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, query, filter]);

  const tableRows = visible.map((row) => [
    ...row.cells,
    <Button
      key="open"
      variant="ghost"
      onClick={() => setOpenRow(row)}
      aria-label={`${labels.detailsOpen}: ${row.detailTitle}`}
    >
      {labels.detailsOpen}
    </Button>,
  ]);

  const tableColumns = [
    ...columns,
    { key: 'details', label: labels.detailsOpen },
  ];

  return (
    <div className={styles.tableSection} data-tour="admin-table">
      <div className={styles.filters}>
        <Input
          label={labels.searchLabel}
          placeholder={labels.searchPlaceholder}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {filterOptions && filterOptions.length > 0 ? (
          <label className={styles.filterField}>
            <span className={styles.filterLabel}>{labels.filterLabel}</span>
            <select
              className={styles.select}
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="">{labels.filterAll}</option>
              {filterOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      ) : (
        <Table
          columns={tableColumns}
          rows={tableRows}
          caption={labels.searchLabel}
          emptyLabel={labels.noMatches}
        />
      )}

      <Sheet
        open={openRow !== null}
        onClose={() => setOpenRow(null)}
        title={openRow?.detailTitle ?? ''}
        closeLabel={labels.detailsClose}
      >
        {openRow ? (
          <dl className={styles.detailList}>
            {openRow.detail.map((field) => (
              <div key={field.label} className={styles.detailRow}>
                <dt className={styles.detailLabel}>{field.label}</dt>
                <dd className={styles.detailValue}>{field.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Sheet>
    </div>
  );
}
