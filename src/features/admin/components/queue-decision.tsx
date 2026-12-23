// QueueDecision: the two decisions a queued document gets — verify, or
// reject with a reason. Rendered inside the record's detail sheet; the
// decision goes through a server action that today answers
// 'unavailable', shown as an honest notice.
'use client';

import { useState } from 'react';
import { Button } from '@/components/button';
import { Input } from '@/components/fields';
import { reviewQueuedDocument } from '../actions/verification-review';
import styles from '../admin.module.css';

export interface QueueDecisionLabels {
  verify: string;
  reject: string;
  reasonLabel: string;
  reasonRequired: string;
  unavailable: string;
}

export function QueueDecision({
  documentId,
  labels,
}: {
  documentId: string;
  labels: QueueDecisionLabels;
}) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<'unavailable' | 'reason' | null>(null);

  async function decide(decision: 'verify' | 'reject') {
    if (decision === 'reject' && !reason.trim()) {
      setNotice('reason');
      return;
    }
    setBusy(true);
    setNotice(null);
    const result = await reviewQueuedDocument(
      documentId,
      decision,
      decision === 'reject' ? reason.trim() : null,
    );
    setBusy(false);
    if (result === 'unavailable') setNotice('unavailable');
  }

  return (
    <div className={styles.badgeRow}>
      <Input
        label={labels.reasonLabel}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
      <div className={styles.badgeRow}>
        <Button onClick={() => void decide('verify')} disabled={busy}>
          {labels.verify}
        </Button>
        <Button
          variant="secondary"
          onClick={() => void decide('reject')}
          disabled={busy}
        >
          {labels.reject}
        </Button>
      </div>
      {notice ? (
        <p role="alert">
          {notice === 'reason' ? labels.reasonRequired : labels.unavailable}
        </p>
      ) : null}
    </div>
  );
}
