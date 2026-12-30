// ListingForm: the owner listing editor — pick a catalog type, fill its
// spec fields, add up to six photos, set the day price and block dates,
// then save as draft or submit for approval. Validation runs through the
// domain rule in the browser for fast feedback and again in the server
// action; the form never trusts its own check.
'use client';

import { useEffect, useState } from 'react';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { BlockedDates } from '@/domain/types/listing';
import type { Locale } from '@/lib/i18n';
import {
  LISTING_DRAFT_LIMITS,
  validateListingDraft,
  type DraftIssue,
  type ListingDraftInput,
} from '@/domain/rules/listing-draft';
import { submitListingDraft } from '../actions/save-listing';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ChoiceRow, Input, TextArea } from '@/components/fields';
import { BlockedDatesEditor } from './blocked-dates-editor';
import { PhotoSlots, type PhotoEntry } from './photo-slots';
import styles from '../owner.module.css';

export interface ListingFormLabels {
  typeTitle: string;
  typeHint: string;
  title: string;
  titlePlaceholder: string;
  description: string;
  descriptionPlaceholder: string;
  city: string;
  cityPlaceholder: string;
  specsTitle: string;
  priceTitle: string;
  pricePerDay: string;
  pricePerDayPlaceholder: string;
  priceHint: string;
  photosTitle: string;
  photosHint: string;
  photoAdd: string;
  photoRemove: string;
  photoLimit: string;
  photoCount: string;
  blockedTitle: string;
  blockedHint: string;
  blockedFrom: string;
  blockedTo: string;
  blockedAdd: string;
  blockedRemove: string;
  blockedEmpty: string;
  blockedOrderError: string;
  issuesTitle: string;
  requiredSuffix: string;
  tooLongSuffix: string;
  saveDraft: string;
  submitForApproval: string;
  saving: string;
  unavailable: string;
  saved: string;
  typeLabel: string;
  titleLabel: string;
  cityLabel: string;
  photoLabel: string;
  priceLabel: string;
  noTypes: string;
}

/** Parse a user-typed EGP amount into piasters; empty/invalid is 0. */
function parseEgpToMinor(value: string): number {
  const parsed = Number(value.replace(/[^\d.]/g, ''));
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.round(parsed * 100);
}

export function ListingForm({
  locale,
  types,
  labels,
}: {
  locale: Locale;
  types: EquipmentType[];
  labels: ListingFormLabels;
}) {
  const [typeId, setTypeId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [pricePerDay, setPricePerDay] = useState('');
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDates[]>([]);
  const [issues, setIssues] = useState<DraftIssue[] | null>(null);
  const [notice, setNotice] = useState<'unavailable' | 'saved' | null>(null);
  const [saving, setSaving] = useState(false);

  const chosenType = types.find((type) => type.id === typeId) ?? null;

  // Object URLs die with the component; revoke whatever is left on unmount.
  useEffect(
    () => () => {
      photos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  function typeName(type: EquipmentType): string {
    return locale === 'ar' ? type.nameAr : type.nameEn;
  }

  function issueSuffix(issue: DraftIssue): string {
    return issue.code === 'tooLong' ? labels.tooLongSuffix : labels.requiredSuffix;
  }

  function issueFor(field: string): string | undefined {
    const issue = issues?.find((candidate) => candidate.field === field);
    return issue ? issueSuffix(issue) : undefined;
  }

  function issueLabel(issue: DraftIssue): string {
    switch (issue.field) {
      case 'type':
        return labels.typeLabel;
      case 'title':
        return labels.titleLabel;
      case 'description':
        return labels.description;
      case 'city':
        return labels.cityLabel;
      case 'photo':
        return labels.photoLabel;
      case 'price':
        return labels.priceLabel;
      default:
        return issue.specLabel ?? issue.field;
    }
  }

  async function submit(intent: 'draft' | 'submit') {
    const input: ListingDraftInput = {
      typeId: typeId || null,
      title,
      description,
      city,
      specs,
      pricePerDayMinor: parseEgpToMinor(pricePerDay),
      photoCount: photos.length,
      blockedDates,
    };
    const found = validateListingDraft(input, chosenType);
    const extra: DraftIssue[] =
      typeId && !chosenType ? [{ field: 'type' }] : [];
    const all = [...extra, ...found];
    if (all.length > 0) {
      setIssues(all);
      setNotice(null);
      return;
    }
    setSaving(true);
    const result = await submitListingDraft(input, intent);
    setSaving(false);
    if (!result.ok) {
      setIssues(result.issues);
      setNotice(null);
      return;
    }
    setIssues(null);
    setNotice(result.result.status === 'saved' ? 'saved' : 'unavailable');
  }

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        void submit('submit');
      }}
    >
      {issues && issues.length > 0 ? (
        <div className={styles.issues} role="alert">
          <p className={styles.issuesTitle}>{labels.issuesTitle}</p>
          <ul className={styles.issuesList}>
            {issues.map((issue) => (
              <li key={issue.field}>
                {issueLabel(issue)}: {issueSuffix(issue)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {notice ? (
        <p className={styles.notice} role="status">
          {notice === 'saved' ? labels.saved : labels.unavailable}
        </p>
      ) : null}

      <Card className={styles.formSection} heading={labels.typeTitle}>
        <p className={styles.recordMeta}>{labels.typeHint}</p>
        {types.length === 0 ? (
          <p className={styles.recordMeta}>{labels.noTypes}</p>
        ) : (
          <div className={styles.typeGrid} role="radiogroup" aria-label={labels.typeTitle}>
            {types.map((type) => (
              <ChoiceRow
                key={type.id}
                name="listing-type"
                value={type.id}
                label={typeName(type)}
                description={type.descriptionEn || undefined}
                checked={typeId === type.id}
                onChange={(value) => {
                  setTypeId(value);
                  setSpecs({});
                  setIssues(null);
                }}
              />
            ))}
          </div>
        )}
        {issueFor('type') ? (
          <p className={styles.recordMeta} role="alert">
            {labels.typeLabel}: {labels.requiredSuffix}
          </p>
        ) : null}
      </Card>

      <Card className={styles.formSection} heading={labels.title}>
        <Input
          label={labels.title}
          placeholder={labels.titlePlaceholder}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={issueFor('title')}
          maxLength={LISTING_DRAFT_LIMITS.title}
          required
        />
        <TextArea
          label={labels.description}
          placeholder={labels.descriptionPlaceholder}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={LISTING_DRAFT_LIMITS.description}
          rows={4}
        />
        <Input
          label={labels.city}
          placeholder={labels.cityPlaceholder}
          value={city}
          onChange={(event) => setCity(event.target.value)}
          error={issueFor('city')}
          maxLength={LISTING_DRAFT_LIMITS.city}
          required
        />
      </Card>

      {chosenType && chosenType.specFields.length > 0 ? (
        <Card className={styles.formSection} heading={labels.specsTitle}>
          <div className={styles.formGrid}>
            {chosenType.specFields.map((spec) => (
              <Input
                key={spec.key}
                label={`${spec.label}${spec.unit ? ` (${spec.unit})` : ''}`}
                value={specs[spec.key] ?? ''}
                onChange={(event) =>
                  setSpecs((current) => ({ ...current, [spec.key]: event.target.value }))
                }
                error={issueFor(`spec.${spec.key}`)}
                maxLength={LISTING_DRAFT_LIMITS.specValue}
                required={spec.required}
              />
            ))}
          </div>
        </Card>
      ) : null}

      <Card className={styles.formSection} heading={labels.priceTitle}>
        <p className={styles.recordMeta}>{labels.priceHint}</p>
        <div className={styles.formGrid}>
          <Input
            label={labels.pricePerDay}
            placeholder={labels.pricePerDayPlaceholder}
            inputMode="decimal"
            maxLength={15}
            value={pricePerDay}
            onChange={(event) => setPricePerDay(event.target.value)}
          />
        </div>
        {issueFor('price') ? (
          <p className={styles.recordMeta} role="alert">
            {labels.priceLabel}: {labels.requiredSuffix}
          </p>
        ) : null}
      </Card>

      <Card className={styles.formSection} heading={labels.photosTitle}>
        <p className={styles.recordMeta}>{labels.photosHint}</p>
        <PhotoSlots
          photos={photos}
          onChange={setPhotos}
          labels={{
            add: labels.photoAdd,
            remove: labels.photoRemove,
            limit: labels.photoLimit,
            count: labels.photoCount,
          }}
        />
        {issueFor('photo') ? (
          <p className={styles.recordMeta} role="alert">
            {labels.photoLabel}: {labels.requiredSuffix}
          </p>
        ) : null}
      </Card>

      <Card className={styles.formSection} heading={labels.blockedTitle}>
        <p className={styles.recordMeta}>{labels.blockedHint}</p>
        <BlockedDatesEditor
          ranges={blockedDates}
          onChange={setBlockedDates}
          labels={{
            from: labels.blockedFrom,
            to: labels.blockedTo,
            add: labels.blockedAdd,
            remove: labels.blockedRemove,
            empty: labels.blockedEmpty,
            orderError: labels.blockedOrderError,
          }}
        />
      </Card>

      <div className={styles.formActions}>
        <Button type="submit" disabled={saving}>
          {saving ? labels.saving : labels.submitForApproval}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={saving}
          onClick={() => void submit('draft')}
        >
          {labels.saveDraft}
        </Button>
      </div>
    </form>
  );
}
