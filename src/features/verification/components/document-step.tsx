// DocumentStep: the client form of the verification document step — one
// row per required document with its file, the number on it, its expiry
// date and its state, plus a clear "still missing" marker per row. The
// submit goes through a server action; with no backend it answers
// 'unavailable' and the honest notice shows — nothing pretends to save.
'use client';

import { useState } from 'react';
import type {
  VerificationDocKind,
  VerificationDocument,
} from '@/domain/types/verification';
import type { DocumentDisplayState } from '@/domain/rules/verification';
import { Badge } from '@/components/badge';
import type { BadgeTone } from '@/components/badge';
import { Button } from '@/components/button';
import { Input } from '@/components/fields';
import { submitVerificationDocuments } from '../actions/verification';
import type { DocumentDraft } from '../verification-data';
import styles from '../verification.module.css';

export type RowDisplayState = DocumentDisplayState | 'missing';

export interface DocumentRowData {
  kind: VerificationDocKind;
  /** The latest document on file for this kind, if any. */
  document: VerificationDocument | null;
  display: RowDisplayState;
}

export interface DocumentStepLabels {
  fileLabel: string;
  numberLabel: string;
  expiryLabel: string;
  stateLabels: Record<RowDisplayState, string>;
  submit: string;
  submitting: string;
  unavailable: string;
}

const STATE_TONES: Record<RowDisplayState, BadgeTone> = {
  missing: 'neutral',
  waiting: 'info',
  verified: 'success',
  rejected: 'danger',
  expiring: 'warning',
  expired: 'danger',
};

interface RowState {
  fileName: string;
  number: string;
  expiryDate: string;
}

export function DocumentStep({
  rows,
  kindLabels,
  labels,
}: {
  rows: DocumentRowData[];
  kindLabels: Record<VerificationDocKind, string>;
  labels: DocumentStepLabels;
}) {
  const [values, setValues] = useState<Record<string, RowState>>(() =>
    Object.fromEntries(
      rows.map((row) => [
        row.kind,
        {
          fileName: row.document?.fileName ?? '',
          number: row.document?.number ?? '',
          expiryDate: row.document?.expiryDate ?? '',
        },
      ]),
    ),
  );
  const [busy, setBusy] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  function update(kind: VerificationDocKind, patch: Partial<RowState>) {
    setValues((prev) => ({
      ...prev,
      [kind]: { ...prev[kind], ...patch },
    }));
  }

  async function submit() {
    setBusy(true);
    setUnavailable(false);
    const drafts: DocumentDraft[] = rows.map((row) => ({
      kind: row.kind,
      number: values[row.kind].number,
      fileName: values[row.kind].fileName,
      expiryDate: values[row.kind].expiryDate || null,
    }));
    const result = await submitVerificationDocuments(drafts);
    setBusy(false);
    if (result === 'unavailable') setUnavailable(true);
  }

  return (
    <div className={styles.section}>
      <ul className={styles.docList}>
        {rows.map((row) => {
          const value = values[row.kind];
          return (
            <li key={row.kind} className={styles.docRow}>
              <div className={styles.docHead}>
                <span className={styles.docKind}>{kindLabels[row.kind]}</span>
                <Badge tone={STATE_TONES[row.display]}>
                  {labels.stateLabels[row.display]}
                </Badge>
              </div>
              {row.document?.rejectionReason ? (
                <p className={`${styles.notice} ${styles.noticeError}`} role="note">
                  {row.document.rejectionReason}
                </p>
              ) : null}
              <div className={styles.docGrid}>
                <Input
                  label={labels.fileLabel}
                  type="file"
                  onChange={(event) =>
                    update(row.kind, {
                      fileName: event.target.files?.[0]?.name ?? '',
                    })
                  }
                />
                <Input
                  label={labels.numberLabel}
                  value={value.number}
                  onChange={(event) =>
                    update(row.kind, { number: event.target.value })
                  }
                />
                <Input
                  label={labels.expiryLabel}
                  type="date"
                  value={value.expiryDate}
                  onChange={(event) =>
                    update(row.kind, { expiryDate: event.target.value })
                  }
                />
              </div>
              {value.fileName ? (
                <p className={styles.fileName}>{value.fileName}</p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {unavailable ? (
        <p className={`${styles.notice} ${styles.noticeWarn}`} role="alert">
          {labels.unavailable}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button onClick={() => void submit()} disabled={busy}>
          {busy ? labels.submitting : labels.submit}
        </Button>
      </div>
    </div>
  );
}
