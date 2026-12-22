// ListingFormScreen: server wrapper for the owner listing form. It owns
// every visible string (translated here, passed down as labels) and hands
// the approved catalog types to the client form.
import type { EquipmentType } from '@/domain/types/equipment-type';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { ListingForm, type ListingFormLabels } from '../components/listing-form';
import styles from '../owner.module.css';

export function ListingFormScreen({
  locale,
  types,
}: {
  locale: Locale;
  types: EquipmentType[];
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const labels: ListingFormLabels = {
    typeTitle: t('owner.form.typeTitle'),
    typeHint: t('owner.form.typeHint'),
    title: t('owner.form.titleField'),
    titlePlaceholder: t('owner.form.titlePlaceholder'),
    description: t('owner.form.description'),
    descriptionPlaceholder: t('owner.form.descriptionPlaceholder'),
    city: t('owner.form.city'),
    cityPlaceholder: t('owner.form.cityPlaceholder'),
    specsTitle: t('owner.form.specsTitle'),
    priceTitle: t('owner.form.priceTitle'),
    pricePerDay: t('owner.form.pricePerDay'),
    pricePerDayPlaceholder: t('owner.form.pricePlaceholder'),
    pricePerHour: t('owner.form.pricePerHour'),
    pricePerHourPlaceholder: t('owner.form.pricePlaceholder'),
    priceHint: t('owner.form.priceHint'),
    photosTitle: t('owner.form.photosTitle'),
    photosHint: t('owner.form.photosHint'),
    photoAdd: t('owner.form.photoAdd'),
    photoRemove: t('owner.form.photoRemove'),
    photoLimit: t('owner.form.photoLimit'),
    photoCount: t('owner.form.photoCount'),
    blockedTitle: t('owner.form.blockedTitle'),
    blockedHint: t('owner.form.blockedHint'),
    blockedFrom: t('owner.form.blockedFrom'),
    blockedTo: t('owner.form.blockedTo'),
    blockedAdd: t('owner.form.blockedAdd'),
    blockedRemove: t('owner.form.blockedRemove'),
    blockedEmpty: t('owner.form.blockedEmpty'),
    blockedOrderError: t('owner.form.blockedOrderError'),
    issuesTitle: t('owner.form.issuesTitle'),
    requiredSuffix: t('owner.form.required'),
    saveDraft: t('owner.form.saveDraft'),
    submitForApproval: t('owner.form.submit'),
    saving: t('owner.form.saving'),
    unavailable: t('owner.form.unavailable'),
    saved: t('owner.form.saved'),
    typeLabel: t('owner.form.typeLabel'),
    titleLabel: t('owner.form.titleLabel'),
    cityLabel: t('owner.form.cityLabel'),
    photoLabel: t('owner.form.photoLabel'),
    priceLabel: t('owner.form.priceLabel'),
    noTypes: t('owner.form.noTypes'),
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('owner.form.screenTitle')}</h1>
      <ListingForm locale={locale} types={types} labels={labels} />
    </div>
  );
}
