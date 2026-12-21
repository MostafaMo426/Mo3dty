// Gallery section: Input, TextArea, ChoiceRow, Checkbox — default, hint,
// error and disabled states.
'use client';

import { useState } from 'react';
import { translate } from '@/lib/i18n';
import { Checkbox, ChoiceRow, Input, TextArea } from '@/components/fields';
import styles from './gallery.module.css';

export function FieldsSection({ locale }: { locale: 'ar' | 'en' }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const [choice, setChoice] = useState('individual');
  const [checked, setChecked] = useState(true);
  return (
    <section className={styles.section}>
      <h2>{t('ds.fields')}</h2>
      <div className={styles.stack}>
        <Input label={t('ds.inputLabel')} hint={t('ds.inputHint')} placeholder={t('ds.inputPlaceholder')} />
        <Input label={t('ds.inputLabel')} error={t('ds.inputError')} defaultValue="bad" />
        <TextArea label={t('ds.textareaLabel')} placeholder={t('ds.textareaPlaceholder')} />
        <fieldset className={styles.stack} style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="sr-only">{t('ds.choiceLegend')}</legend>
          <ChoiceRow
            name="renter-kind"
            value="individual"
            label={t('ds.choiceIndividual')}
            description={t('ds.choiceIndividualDesc')}
            checked={choice === 'individual'}
            onChange={setChoice}
          />
          <ChoiceRow
            name="renter-kind"
            value="company"
            label={t('ds.choiceCompany')}
            description={t('ds.choiceCompanyDesc')}
            checked={choice === 'company'}
            onChange={setChoice}
          />
        </fieldset>
        <Checkbox label={t('ds.checkboxLabel')} checked={checked} onChange={setChecked} />
        <Input label={t('ds.disabled')} disabled defaultValue={t('ds.disabled')} />
      </div>
    </section>
  );
}
