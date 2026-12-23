// BookFlowScreen: server wrapper for the booking wizard. It owns every
// visible string (translated here, passed down as labels) and renders the
// client flow with the listing it books.
import type { ListingDetail } from '@/domain/types/listing';
import type {
  VerificationBlockReason,
  VerificationDocKind,
} from '@/domain/types/verification';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import {
  BookingFlow,
  type BookingFlowLabels,
  type BookingWallLabels,
} from '../components/booking-flow';
import styles from '../booking.module.css';

const WALL_KIND_KEYS: Record<VerificationDocKind, MessageKey> = {
  national_id: 'verify.docKind.national_id',
  commercial_register: 'verify.docKind.commercial_register',
  representative_id: 'verify.docKind.representative_id',
  vehicle_licence: 'verify.docKind.vehicle_licence',
  driver_licence: 'verify.docKind.driver_licence',
};

const WALL_REASON_KEYS: Record<VerificationBlockReason, MessageKey> = {
  missing: 'verify.wallReason.missing',
  waiting: 'verify.wallReason.waiting',
  rejected: 'verify.wallReason.rejected',
  expired: 'verify.wallReason.expired',
};

export function BookFlowScreen({
  locale,
  listing,
}: {
  locale: Locale;
  listing: ListingDetail;
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const labels: BookingFlowLabels = {
    stepDates: t('book.stepDates'),
    stepSummary: t('book.stepSummary'),
    stepContract: t('book.stepContract'),
    stepPayment: t('book.stepPayment'),
    datesTitle: t('book.datesTitle'),
    startDate: t('book.startDate'),
    endDate: t('book.endDate'),
    continueCta: t('book.continue'),
    backCta: t('book.back'),
    datesError: t('book.datesError'),
    quoteUnavailable: t('book.quoteUnavailable'),
    rejectedWindow: t('book.rejectedWindow'),
    rejectedConflict: t('book.rejectedConflict'),
    rejectedListing: t('book.rejectedListing'),
    rejectedOther: t('book.rejectedOther'),
    requestingQuote: t('book.requestingQuote'),
    toPayment: t('book.toPayment'),
    summaryTitle: t('book.summaryTitle'),
    toContract: t('book.toContract'),
    daysUnit: t('book.daysUnit'),
    title: t('book.quoteTitle'),
    subtotal: t('book.subtotal'),
    commission: t('book.commission'),
    ownerShare: t('book.ownerShare'),
    total: t('book.total'),
    contractTitle: t('book.contractTitle'),
    renter: t('book.renter'),
    owner: t('book.owner'),
    window: t('book.window'),
    signature: t('book.signature'),
    signaturePlaceholder: t('book.signaturePlaceholder'),
    signatureHint: t('book.signatureHint'),
    signatureError: t('book.signatureError'),
    paymentTitle: t('book.paymentTitle'),
    payCta: t('book.payCta'),
    paying: t('book.paying'),
    unavailable: t('book.paymentUnavailable'),
    rejected: t('book.paymentRejected'),
    secureNote: t('book.secureNote'),
  };

  const wallLabels: BookingWallLabels = {
    title: t('verify.wallTitle'),
    cta: t('verify.wallCta'),
    reasons: Object.fromEntries(
      (Object.keys(WALL_REASON_KEYS) as VerificationBlockReason[]).map(
        (reason) => [reason, t(WALL_REASON_KEYS[reason])],
      ),
    ) as Record<VerificationBlockReason, string>,
    docNames: Object.fromEntries(
      (Object.keys(WALL_KIND_KEYS) as VerificationDocKind[]).map((kind) => [
        kind,
        t(WALL_KIND_KEYS[kind]),
      ]),
    ) as Record<VerificationDocKind, string>,
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('book.screenTitle')}</h1>
      <p className={styles.recordMeta}>
        {listing.title} ·{' '}
        {locale === 'ar' ? listing.type.nameAr : listing.type.nameEn}
      </p>
      <BookingFlow
        locale={locale}
        listingId={listing.id}
        ownerName={listing.owner.name}
        labels={labels}
        wallLabels={wallLabels}
      />
    </div>
  );
}
