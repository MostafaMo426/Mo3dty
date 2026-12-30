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
        </div>
      </div>

      <div className={styles.whatsapp}>
        <a
          className={`${styles.whatsappButton} lift-hover`}
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            className={styles.whatsappGlyph}
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="currentColor"
              d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
            />
          </svg>
          <span>{t('contact.whatsapp')}</span>
        </a>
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
            tooLong: t('contact.tooLong'),
            honeypot: t('contact.honeypot'),
          }}
        />
      </section>
    </div>
  );
}
