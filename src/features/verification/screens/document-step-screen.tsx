// DocumentStepScreen: /verify — the renter's document step. One row per
// document the account kind requires, each with its file, number, expiry
// and state, plus what is still missing. With no account on file the
// screen shows the honest empty state and points at the signup choice.
import Link from 'next/link';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import type {
  VerificationDocKind,
  VerificationDocument,
} from '@/domain/types/verification';
import {
  documentDisplayState,
  requiredDocumentKinds,
  type DocumentDisplayState,
} from '@/domain/rules/verification';
import { EmptyState } from '@/components/feedback';
import {
  DocumentStep,
  type DocumentRowData,
  type RowDisplayState,
} from '../components/document-step';
import type { DocumentStepData } from '../verification-data';
import styles from '../verification.module.css';

const KIND_KEYS: Record<VerificationDocKind, MessageKey> = {
  national_id: 'verify.docKind.national_id',
  commercial_register: 'verify.docKind.commercial_register',
  representative_id: 'verify.docKind.representative_id',
  vehicle_licence: 'verify.docKind.vehicle_licence',
  driver_licence: 'verify.docKind.driver_licence',
};

const STATE_KEYS: Record<RowDisplayState, MessageKey> = {
  missing: 'verify.state.missing',
  waiting: 'verify.state.waiting',
  verified: 'verify.state.verified',
  rejected: 'verify.state.rejected',
  expiring: 'verify.state.expiring',
  expired: 'verify.state.expired',
};

function latestFor(
  documents: VerificationDocument[],
  kind: VerificationDocKind,
): VerificationDocument | null {
  return documents.find((d) => d.kind === kind) ?? null;
}

export function DocumentStepScreen({
  locale,
  data,
}: {
  locale: Locale;
  data: DocumentStepData;
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const prefix = pathForLocale('', locale);
  const { renter } = data;

  if (renter === null) {
    return (
      <div className={styles.page}>
        <h1 className={styles.sectionTitle}>{t('verify.screenTitle')}</h1>
        <EmptyState
          title={t('verify.emptyTitle')}
          description={t('verify.emptyDesc')}
          action={
            <Link className={`${styles.ctaLink} lift-hover`} href={`${prefix}/signup`}>
              {t('verify.chooseKindCta')}
            </Link>
          }
        />
      </div>
    );
  }

  const today = new Date();
  const kinds = requiredDocumentKinds(renter.renterKind);
  const rows: DocumentRowData[] = kinds.map((kind) => {
    const document = latestFor(renter.documents, kind);
    const display: RowDisplayState = document
      ? (documentDisplayState(document, today) as DocumentDisplayState)
      : 'missing';
    return { kind, document, display };
  });
  const missing = rows
    .filter((row) => row.display === 'missing')
    .map((row) => t(KIND_KEYS[row.kind]));

  return (
    <div className={styles.page}>
      <div className={styles.sectionHead}>
        <h1 className={styles.sectionTitle}>{t('verify.screenTitle')}</h1>
      </div>
      <p className={styles.recordMeta}>{t('verify.subtitle')}</p>
      {missing.length > 0 ? (
        <p className={`${styles.notice} ${styles.noticeWarn}`} role="note">
          {t('verify.missingPrefix')} {missing.join(locale === 'ar' ? '، ' : ', ')}
        </p>
      ) : null}
      <DocumentStep
        rows={rows}
        kindLabels={Object.fromEntries(
          kinds.map((kind) => [kind, t(KIND_KEYS[kind])]),
        ) as Record<VerificationDocKind, string>}
        labels={{
          fileLabel: t('verify.fileLabel'),
          numberLabel: t('verify.numberLabel'),
          expiryLabel: t('verify.expiryLabel'),
          stateLabels: Object.fromEntries(
            (Object.keys(STATE_KEYS) as RowDisplayState[]).map((state) => [
              state,
              t(STATE_KEYS[state]),
            ]),
          ) as Record<RowDisplayState, string>,
          submit: t('verify.submit'),
          submitting: t('verify.submitting'),
          unavailable: t('verify.unavailable'),
        }}
      />
    </div>
  );
}
