// ContactScreen: /contact — what the page is for, the direct channels
// (email, phone, WhatsApp with a prefilled message in the page's
// language) and the message form. Server component; the form is a
// client island. No walkthrough lives here — the surface owns no guide.
import type { Locale, MessageKey } from '@/lib/i18n';
import { translate } from '@/lib/i18n';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  CONTACT_WHATSAPP_BASE,
} from '@/lib/contact';
import { ContactForm } from '../components/contact-form';
import styles from '../contact.module.css';

export interface ContactScreenProps {
  locale: Locale;
  /** NEXT_PUBLIC_CONTACT_FORM_ENDPOINT; null disables sending. */
  endpoint: string | null;
}

export function ContactScreen({ locale, endpoint }: ContactScreenProps) {
  const t = (key: MessageKey) => translate(locale, key);
  const whatsappHref = `${CONTACT_WHATSAPP_BASE}?text=${encodeURIComponent(
    t('contact.whatsappText'),
  )}`;

  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('contact.title')}</h1>
      <p className={styles.intro}>{t('contact.intro')}</p>

      <div className={styles.methods}>
        <div className={styles.method}>
          <span className={styles.methodLabel}>{t('contact.emailLabel')}</span>
          <a className={styles.methodValue} href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </div>
        <div className={styles.method}>
          <span className={styles.methodLabel}>{t('contact.phoneLabel')}</span>
          <a className={styles.methodValue} href={`tel:${CONTACT_PHONE_TEL}`}>
            {CONTACT_PHONE_DISPLAY}
          </a>
          <a
            className={`${styles.methodValue} ${styles.methodAction}`}
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('contact.whatsapp')}
          </a>
        </div>
      </div>

      <section className={styles.formSection} aria-labelledby="contact-form-title">
        <h2 id="contact-form-title" className={styles.formTitle}>
          {t('contact.formTitle')}
        </h2>
        <ContactForm
          endpoint={endpoint}
          email={CONTACT_EMAIL}
          labels={{
            name: t('contact.nameLabel'),
            email: t('contact.emailFieldLabel'),
            subject: t('contact.subjectLabel'),
            message: t('contact.messageLabel'),
            submit: t('contact.submit'),
            submitting: t('contact.submitting'),
            success: t('contact.success'),
            error: t('contact.error'),
            unavailable: t('contact.unavailable'),
            required: t('contact.required'),
            invalidEmail: t('contact.invalidEmail'),
            honeypot: t('contact.honeypot'),
          }}
        />
      </section>
    </div>
  );
}
