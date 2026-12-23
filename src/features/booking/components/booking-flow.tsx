// BookingFlow: the client booking wizard — pick the rental dates, get the
// server-computed day-price total with commission and owner share broken
// out, sign the contract, then pay. Every transition goes through a server
// action; with no backend the quote answers 'unavailable' and the flow
// stops on an honest message — it can never complete on a fake price.
'use client';

import { useState } from 'react';
import type { BookingTotals } from '@/domain/types/booking';
import type {
  VerificationBlock,
  VerificationBlockReason,
  VerificationDocKind,
} from '@/domain/types/verification';
import { pathForLocale } from '@/lib/locale';
import { VerificationWall } from '@/components/verification-wall';
import {
  requestBookingQuote,
  requestVerificationWall,
} from '../actions/booking-flow';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Input } from '@/components/fields';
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
  continueCta: string;
  backCta: string;
  datesError: string;
  quoteUnavailable: string;
  rejectedWindow: string;
  rejectedConflict: string;
  rejectedListing: string;
  rejectedOther: string;
  requestingQuote: string;
  toPayment: string;
  summaryTitle: string;
  toContract: string;
  daysUnit: string;
}

/** Translated strings the shared verification wall needs. */
export interface BookingWallLabels {
  title: string;
  cta: string;
  reasons: Record<VerificationBlockReason, string>;
  docNames: Record<VerificationDocKind, string>;
}

const STEP_ORDER: Step[] = ['dates', 'summary', 'contract', 'payment'];

export function BookingFlow({
  locale,
  listingId,
  ownerName,
  labels,
  wallLabels,
}: {
  locale: 'ar' | 'en';
  listingId: string;
  ownerName: string;
  labels: BookingFlowLabels;
  wallLabels: BookingWallLabels;
}) {
  const [step, setStep] = useState<Step>('dates');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [quote, setQuote] = useState<{
    totals: BookingTotals;
    days: number;
  } | null>(null);
  const [signatureName, setSignatureName] = useState('');
  const [signatureError, setSignatureError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [wall, setWall] = useState<VerificationBlock | null>(null);

  const unitCountText = quote
    ? labels.daysUnit.replace('{count}', String(quote.days))
    : '';

  function quoteErrorText(reason: string): string {
    switch (reason) {
      case 'invalid_window':
        return labels.rejectedWindow;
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
      startDate,
      endDate,
    });
    setBusy(false);
    if (reply.status === 'ok') {
      setQuote({ totals: reply.totals, days: reply.days });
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
    void requestQuote();
  }

  async function continueFromContract() {
    if (!signatureName.trim()) {
      setSignatureError(labels.signatureError);
      return;
    }
    setSignatureError(undefined);
    // The one verification check runs before payment renders: a stopped
    // account meets the wall naming the exact document to fix.
    setBusy(true);
    const block = await requestVerificationWall();
    setBusy(false);
    setWall(block);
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
        wall ? (
          <>
            <VerificationWall
              labels={{
                title: wallLabels.title,
                documentName: wallLabels.docNames[wall.kind],
                reason: wallLabels.reasons[wall.reason],
                rejectionDetail: wall.detail ?? undefined,
                cta: wallLabels.cta,
                href: pathForLocale('/verify', locale),
              }}
            />
            <div className={styles.actions}>
              <Button
                variant="secondary"
                onClick={() => {
                  setWall(null);
                  setStep('contract');
                }}
              >
                {labels.backCta}
              </Button>
            </div>
          </>
        ) : (
          <>
            <PaymentStep
              locale={locale}
              listingId={listingId}
              startDate={startDate}
              endDate={endDate}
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
        )
      ) : null}
    </div>
  );
}
