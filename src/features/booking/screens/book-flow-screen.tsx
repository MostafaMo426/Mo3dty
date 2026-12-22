// BookFlowScreen: server wrapper for the booking wizard. It owns every
// visible string (translated here, passed down as labels) and renders the
// client flow with the listing it books.
import type { ListingDetail } from '@/domain/types/listing';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { BookingFlow, type BookingFlowLabels } from '../components/booking-flow';
import styles from '../booking.module.css';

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
    unitLabel: t('book.unitLabel'),
    unitDay: t('book.unitDay'),
    unitHour: t('book.unitHour'),
    hours: t('book.hours'),
    hoursHint: t('book.hoursHint'),
    continueCta: t('book.continue'),
    backCta: t('book.back'),
    datesError: t('book.datesError'),
    hoursError: t('book.hoursError'),
    quoteUnavailable: t('book.quoteUnavailable'),
    rejectedWindow: t('book.rejectedWindow'),
    rejectedHours: t('book.rejectedHours'),
    rejectedHoursWindow: t('book.rejectedHoursWindow'),
    rejectedConflict: t('book.rejectedConflict'),
    rejectedListing: t('book.rejectedListing'),
    rejectedOther: t('book.rejectedOther'),
    requestingQuote: t('book.requestingQuote'),
    toPayment: t('book.toPayment'),
    summaryTitle: t('book.summaryTitle'),
    toContract: t('book.toContract'),
    daysUnit: t('book.daysUnit'),
    hoursUnit: t('book.hoursUnit'),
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
      />
    </div>
  );
}
