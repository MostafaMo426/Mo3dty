// BookingFlow: the client booking wizard — pick dates and unit, get the
// server-computed total with commission and owner share broken out, sign
// the contract, then pay. Every transition goes through a server action;
// with no backend the quote answers 'unavailable' and the flow stops on
// an honest message — it can never complete on a fake price.
'use client';

import { useState } from 'react';
import type { BookingTotals } from '@/domain/types/booking';
import type { PriceUnit } from '@/domain/types/listing';
import { requestBookingQuote } from '../actions/booking-flow';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ChoiceRow, Input } from '@/components/fields';
import { ContractStep, type ContractStepLabels } from './contract-step';
import { PaymentStep, type PaymentStepLabels } from './payment-step';
import { QuoteSummary, type QuoteSummaryLabels } from './quote-summary';
import styles from '../booking.module.css';

type Step = 'dates' | 'summary' | 'contract' | 'payment';

export interface BookingFlowLabels
  extends QuoteSummaryLabels,
    Omit<ContractStepLabels, keyof QuoteSummaryLabels>,
    Omit<PaymentStepLabels, keyof QuoteSummaryLabels | keyof ContractStepLabels> {
  stepDates: string;
  stepSummary: string;
  stepContract: string;
  stepPayment: string;
  datesTitle: string;
  startDate: string;
  endDate: string;
  unitLabel: string;
  unitDay: string;
  unitHour: string;
  hours: string;
  hoursHint: string;
  continueCta: string;
  backCta: string;
  datesError: string;
  hoursError: string;
  quoteUnavailable: string;
  rejectedWindow: string;
  rejectedHours: string;
  rejectedHoursWindow: string;
  rejectedConflict: string;
  rejectedListing: string;
  rejectedOther: string;
  requestingQuote: string;
  toPayment: string;
  summaryTitle: string;
  toContract: string;
  daysUnit: string;
  hoursUnit: string;
}

const STEP_ORDER: Step[] = ['dates', 'summary', 'contract', 'payment'];

export function BookingFlow({
  locale,
  listingId,
  ownerName,
  labels,
}: {
  locale: 'ar' | 'en';
  listingId: string;
  ownerName: string;
  labels: BookingFlowLabels;
}) {
  const [step, setStep] = useState<Step>('dates');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [unit, setUnit] = useState<PriceUnit>('day');
  const [hoursText, setHoursText] = useState('');
  const [quote, setQuote] = useState<{
    totals: BookingTotals;
    unitCount: number;
  } | null>(null);
  const [signatureName, setSignatureName] = useState('');
  const [signatureError, setSignatureError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const hours =
    unit === 'hour' && /^\d+$/.test(hoursText) ? Number(hoursText) : null;
  const unitCountText = quote
    ? (unit === 'hour' ? labels.hoursUnit : labels.daysUnit).replace(
        '{count}',
        String(quote.unitCount),
      )
    : '';

  function quoteErrorText(reason: string): string {
    switch (reason) {
      case 'invalid_window':
        return labels.rejectedWindow;
      case 'invalid_hours':
        return labels.rejectedHours;
      case 'hours_exceed_window':
        return labels.rejectedHoursWindow;
      case 'date_conflict':
        return labels.rejectedConflict;
      case 'listing_unavailable':
        return labels.rejectedListing;
      default:
        return labels.rejectedOther;
    }
  }

  async function requestQuote() {
    setBusy(true);
    setNotice(null);
    const reply = await requestBookingQuote({
      listingId,
      unit,
      startDate,
      endDate,
      hours: hours ?? undefined,
    });
    setBusy(false);
    if (reply.status === 'ok') {
      setQuote({ totals: reply.totals, unitCount: reply.unitCount });
      setStep('summary');
      return;
    }
    setNotice(
      reply.status === 'unavailable'
        ? labels.quoteUnavailable
        : quoteErrorText(reply.reason),
    );
  }

  function continueFromDates() {
    if (!startDate || !endDate) {
      setNotice(labels.datesError);
      return;
    }
    if (unit === 'hour' && (!hours || hours <= 0)) {
      setNotice(labels.hoursError);
      return;
    }
    void requestQuote();
  }

  function continueFromContract() {
    if (!signatureName.trim()) {
      setSignatureError(labels.signatureError);
      return;
    }
    setSignatureError(undefined);
    setStep('payment');
  }

  const activeIndex = STEP_ORDER.indexOf(step);

  return (
    <div className={styles.section}>
      <ol className={styles.steps} aria-label={labels.datesTitle}>
        {STEP_ORDER.map((name, index) => (
          <li
            key={name}
            className={`${styles.step} ${
              index === activeIndex
                ? styles.stepActive
                : index < activeIndex
                  ? styles.stepDone
                  : ''
            }`}
            aria-current={index === activeIndex ? 'step' : undefined}
          >
            {index + 1}.{' '}
            {name === 'dates'
              ? labels.stepDates
              : name === 'summary'
                ? labels.stepSummary
                : name === 'contract'
                  ? labels.stepContract
                  : labels.stepPayment}
          </li>
        ))}
      </ol>

      {step === 'dates' ? (
        <Card className={styles.flowCard} heading={labels.datesTitle}>
          <div className={styles.formGrid}>
            <Input
              label={labels.startDate}
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <Input
              label={labels.endDate}
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
          <fieldset>
            <legend className={styles.recordMeta}>{labels.unitLabel}</legend>
            <div className={styles.unitRow}>
              <ChoiceRow
                name="booking-unit"
                value="day"
                label={labels.unitDay}
                checked={unit === 'day'}
                onChange={() => setUnit('day')}
              />
              <ChoiceRow
                name="booking-unit"
                value="hour"
                label={labels.unitHour}
                checked={unit === 'hour'}
                onChange={() => setUnit('hour')}
              />
            </div>
          </fieldset>
          {unit === 'hour' ? (
            <Input
              label={labels.hours}
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              hint={labels.hoursHint}
              value={hoursText}
              onChange={(event) => setHoursText(event.target.value)}
            />
          ) : null}
          {notice ? (
            <p className={`${styles.notice} ${styles.noticeWarn}`} role="alert">
              {notice}
            </p>
          ) : null}
          <div className={styles.actions}>
            <Button onClick={continueFromDates} disabled={busy}>
              {busy ? labels.requestingQuote : labels.continueCta}
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 'summary' && quote ? (
        <Card className={styles.flowCard} heading={labels.summaryTitle}>
          <QuoteSummary
            locale={locale}
            totals={quote.totals}
            unitCountText={unitCountText}
            labels={labels}
          />
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => setStep('dates')}>
              {labels.backCta}
            </Button>
            <Button onClick={() => setStep('contract')}>
              {labels.toContract}
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 'contract' && quote ? (
        <>
          <ContractStep
            locale={locale}
            ownerName={ownerName}
            startDate={startDate}
            endDate={endDate}
            unit={unit}
            hours={hours}
            unitCountText={unitCountText}
            totals={quote.totals}
            signatureName={signatureName}
            signatureError={signatureError}
            onSignatureChange={setSignatureName}
            labels={labels}
          />
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => setStep('summary')}>
              {labels.backCta}
            </Button>
            <Button onClick={continueFromContract}>
              {labels.toPayment}
            </Button>
          </div>
        </>
      ) : null}

      {step === 'payment' && quote ? (
        <>
          <PaymentStep
            locale={locale}
            listingId={listingId}
            unit={unit}
            startDate={startDate}
            endDate={endDate}
            hours={hours}
            unitCountText={unitCountText}
            totals={quote.totals}
            signatureName={signatureName}
            labels={labels}
          />
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => setStep('contract')}>
              {labels.backCta}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
