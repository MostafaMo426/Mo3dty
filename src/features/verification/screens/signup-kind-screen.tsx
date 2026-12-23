// SignupKindScreen: /signup — the renter account-type choice. Individual
// renters verify with one ID card; companies verify with a commercial
// register and the representative's ID card. The choice decides what the
// document step asks for. With no backend the submit answers
// 'unavailable' — an honest notice, never a fake account.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { KindChoice, type KindChoiceLabels } from '../components/kind-choice';
import styles from '../verification.module.css';

export function SignupKindScreen({ locale }: { locale: Locale }) {
  const t = (key: MessageKey) => translate(locale, key);

  const labels: KindChoiceLabels = {
    groupLabel: t('signup.groupLabel'),
    individualTitle: t('signup.individualTitle'),
    individualDesc: t('signup.individualDesc'),
    individualDocs: [t('signup.individualDoc1')],
    companyTitle: t('signup.companyTitle'),
    companyDesc: t('signup.companyDesc'),
    companyDocs: [t('signup.companyDoc1'), t('signup.companyDoc2')],
    submit: t('signup.submit'),
    submitting: t('signup.submitting'),
    unavailable: t('signup.unavailable'),
  };

  return (
    <div className={styles.page}>
      <div className={styles.sectionHead}>
        <h1 className={styles.sectionTitle}>{t('signup.title')}</h1>
      </div>
      <p className={styles.recordMeta}>{t('signup.subtitle')}</p>
      <KindChoice labels={labels} />
    </div>
  );
}
