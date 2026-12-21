// Table: semantic table with sticky header option, a real empty state and
// an error state that mirrors EmptyState. Columns and cells arrive as data;
// every label is a prop, not hardcoded.
import type { ReactNode } from 'react';
import { Button } from './button';
import styles from './table.module.css';

export interface TableColumn {
  key: string;
  label: ReactNode;
}

export interface TableError {
  message: string;
  retryLabel: string;
  onRetry?: () => void;
}

export interface TableProps {
  columns: TableColumn[];
  rows: ReactNode[][];
  /** Shown instead of rows when rows is empty — a real empty state. */
  emptyLabel: string;
  /** Shown instead of rows and the empty state when the load failed. */
  error?: TableError;
  caption?: string;
}

export function Table({ columns, rows, emptyLabel, error, caption }: TableProps) {
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        {caption ? <caption className={styles.caption}>{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={styles.th}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {error ? (
            <tr>
              <td className={styles.errorCell} colSpan={columns.length} role="alert">
                <p className={styles.errorMessage}>{error.message}</p>
                {error.onRetry ? (
                  <Button variant="secondary" onClick={error.onRetry}>
                    {error.retryLabel}
                  </Button>
                ) : null}
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td className={styles.empty} colSpan={columns.length}>
                {emptyLabel}
              </td>
            </tr>
          ) : (
            rows.map((cells, rowIndex) => (
              <tr key={rowIndex} className={styles.row}>
                {cells.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={styles.td}
                    // data-label feeds the card layout's ::before under 768px;
                    // only string labels can be echoed into generated content.
                    data-label={
                      typeof columns[cellIndex]?.label === 'string'
                        ? (columns[cellIndex].label as string)
                        : undefined
                    }
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
