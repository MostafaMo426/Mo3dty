// KindChoice: the renter account-type step at signup — individual with
// one ID card, or company with a commercial register and the
// representative's ID card. The choice decides what the document step
// asks for. Submitting goes through a server action; with no backend it
// answers 'unavailable' and the honest notice shows.
'use client';

import { useState } from 'react';
import type { RenterKind } from '@/domain/types/user';
import { Button } from '@/components/button';
import { chooseRenterAccountKind } from '../actions/verification';
import styles from '../verification.module.css';

export interface KindChoiceLabels {
  groupLabel: string;
  individualTitle: string;
  individualDesc: string;
  individualDocs: string[];
  companyTitle: string;
  companyDesc: string;
  companyDocs: string[];
  submit: string;
  submitting: string;
  unavailable: string;
}

export function KindChoice({ labels }: { labels: KindChoiceLabels }) {
  const [kind, setKind] = useState<RenterKind | null>(null);
  const [busy, setBusy] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  async function submit() {
    if (!kind) return;
    setBusy(true);
    setUnavailable(false);
    const result = await chooseRenterAccountKind(kind);
    setBusy(false);
    if (result === 'unavailable') setUnavailable(true);
  }

  const options: {
    value: RenterKind;
    title: string;
    desc: string;
    docs: string[];
  }[] = [
    {
      value: 'individual',
      title: labels.individualTitle,
      desc: labels.individualDesc,
      docs: labels.individualDocs,
    },
    {
      value: 'company',
      title: labels.companyTitle,
      desc: labels.companyDesc,
      docs: labels.companyDocs,
    },
  ];

  return (
    <div className={styles.section}>
      <div
        className={styles.kindGrid}
        role="radiogroup"
        aria-label={labels.groupLabel}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={kind === option.value}
            className={
              kind === option.value ? styles.kindCardSelected : styles.kindCard
            }
            onClick={() => setKind(option.value)}
          >
            <h3 className={styles.kindTitle}>{option.title}</h3>
            <p className={styles.kindDesc}>{option.desc}</p>
            <ul className={styles.kindDocs}>
              {option.docs.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </button>
        ))}
      </div>
      {unavailable ? (
        <p className={`${styles.notice} ${styles.noticeWarn}`} role="alert">
          {labels.unavailable}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button onClick={() => void submit()} disabled={busy || !kind}>
          {busy ? labels.submitting : labels.submit}
        </Button>
      </div>
    </div>
  );
}
