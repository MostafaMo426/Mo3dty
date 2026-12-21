// Table: semantic table with sticky header option and a real empty state.
// Columns and cells arrive as data; the empty label is a prop, not hardcoded.
import type { ReactNode } from 'react';
import styles from './table.module.css';

export interface TableColumn {
  key: string;
  label: ReactNode;
}

export interface TableProps {
  columns: TableColumn[];
  rows: ReactNode[][];
  /** Shown instead of rows when rows is empty — a real empty state. */
  emptyLabel: string;
  caption?: string;
}

export function Table({ columns, rows, emptyLabel, caption }: TableProps) {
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
          {rows.length === 0 ? (
            <tr>
              <td className={styles.empty} colSpan={columns.length}>
                {emptyLabel}
              </td>
            </tr>
          ) : (
            rows.map((cells, rowIndex) => (
              <tr key={rowIndex} className={styles.row}>
                {cells.map((cell, cellIndex) => (
                  <td key={cellIndex} className={styles.td}>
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
