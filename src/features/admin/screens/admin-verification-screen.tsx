// AdminVerificationScreen: /admin/verification — the review queue. Every
// submitted document with its file, number, expiry, the person or asset
// it belongs to, and its state; the detail sheet carries the two
// decisions (verify, or reject with a reason). Honest empty state until
// documents exist.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import type { VerificationQueueItem } from '@/domain/types/verification';
import type { VerificationDocKind } from '@/domain/types/verification';
import {
  documentDisplayState,
  type DocumentDisplayState,
} from '@/domain/rules/verification';
import { Badge } from '@/components/badge';
import type { BadgeTone } from '@/components/badge';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { QueueDecision } from '../components/queue-decision';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

const KIND_KEYS: Record<VerificationDocKind, MessageKey> = {
  national_id: 'verify.docKind.national_id',
  commercial_register: 'verify.docKind.commercial_register',
  representative_id: 'verify.docKind.representative_id',
  vehicle_licence: 'verify.docKind.vehicle_licence',
  driver_licence: 'verify.docKind.driver_licence',
};

const STATE_TONES: Record<DocumentDisplayState, BadgeTone> = {
  waiting: 'info',
  verified: 'success',
  rejected: 'danger',
  expiring: 'warning',
  expired: 'danger',
};

const STATE_KEYS: Record<DocumentDisplayState, MessageKey> = {
  waiting: 'verify.state.waiting',
  verified: 'verify.state.verified',
  rejected: 'verify.state.rejected',
  expiring: 'verify.state.expiring',
  expired: 'verify.state.expired',
};

export function AdminVerificationScreen({
  locale,
  rows,
}: {
  locale: Locale;
  rows: VerificationQueueItem[];
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const today = new Date();

  const tableRows: AdminRow[] = rows.map(({ document, ownerName, assetLabel }) => {
    const display = documentDisplayState(document, today);
    return {
      id: document.id,
      searchText: `${document.number} ${document.fileName ?? ''} ${ownerName} ${assetLabel ?? ''} ${t(KIND_KEYS[document.kind])}`,
      cells: [
        `${t(KIND_KEYS[document.kind])} — ${document.fileName ?? '—'}`,
        document.number,
        document.expiryDate ?? '—',
        ownerName,
        assetLabel ?? '—',
        <Badge key="state" tone={STATE_TONES[display]}>
          {t(STATE_KEYS[display])}
        </Badge>,
      ],
      detailTitle: `${t(KIND_KEYS[document.kind])} — ${ownerName}`,
      detail: [
        { label: t('admin.queue.colDocument'), value: t(KIND_KEYS[document.kind]) },
        { label: t('admin.queue.colFile'), value: document.fileName ?? '—' },
        { label: t('admin.queue.colNumber'), value: document.number },
        { label: t('admin.queue.colExpiry'), value: document.expiryDate ?? '—' },
        { label: t('admin.queue.colOwner'), value: ownerName },
        { label: t('admin.queue.colAsset'), value: assetLabel ?? '—' },
        {
          label: t('admin.queue.colState'),
          value: t(STATE_KEYS[display]),
        },
        ...(document.rejectionReason
          ? [
              {
                label: t('admin.queue.colRejection'),
                value: document.rejectionReason,
              },
            ]
          : []),
        {
          label: t('admin.queue.colDecision'),
          value: (
            <QueueDecision
              documentId={document.id}
              labels={{
                verify: t('admin.queue.verify'),
                reject: t('admin.queue.reject'),
                reasonLabel: t('admin.queue.reasonLabel'),
                reasonRequired: t('admin.queue.reasonRequired'),
                unavailable: t('admin.queue.unavailable'),
              }}
            />
          ),
        },
      ],
    };
  });

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="verification" />
      <section className={styles.section} aria-labelledby="admin-verification">
        <h1 id="admin-verification" className={styles.sectionTitle}>
          {t('admin.queue.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.queue.subtitle')}</p>
        <RecordsTable
          columns={[
            { key: 'document', label: t('admin.queue.colDocument') },
            { key: 'number', label: t('admin.queue.colNumber') },
            { key: 'expiry', label: t('admin.queue.colExpiry') },
            { key: 'owner', label: t('admin.queue.colOwner') },
            { key: 'asset', label: t('admin.queue.colAsset') },
            { key: 'state', label: t('admin.queue.colState') },
          ]}
          rows={tableRows}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.queue.searchPlaceholder'),
            filterLabel: t('admin.filter.all'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.queue.emptyTitle'),
            emptyDescription: t('admin.queue.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
