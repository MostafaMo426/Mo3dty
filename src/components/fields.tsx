// Form fields: Input, TextArea, ChoiceRow (radio), Checkbox.
// All are native controls styled from tokens — keyboard and screen readers
// get correct behaviour for free; strings arrive via props. Every control
// is always associated with its label (useId fallback) and its error text.
'use client';

import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import styles from './fields.module.css';

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  /** id of the error text, linked from the control via aria-describedby. */
  errorId?: string;
  htmlFor?: string;
  children: ReactNode;
}

/** Shared field wrapper: label, control, hint and error text. */
export function Field({ label, hint, error, errorId, htmlFor, children }: FieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && !error ? <p className={styles.hint}>{hint}</p> : null}
      {error ? (
        <p className={styles.error} id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, id, className, ...rest }: InputProps) {
  const autoId = useId();
  const fieldId = id ?? rest.name ?? autoId;
  const errorId = error ? `${fieldId}-error` : undefined;
  return (
    <Field label={label} hint={hint} error={error} errorId={errorId} htmlFor={fieldId}>
      <input
        id={fieldId}
        className={[styles.control, className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        {...rest}
      />
    </Field>
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextArea({ label, hint, error, id, className, ...rest }: TextAreaProps) {
  const autoId = useId();
  const fieldId = id ?? rest.name ?? autoId;
  const errorId = error ? `${fieldId}-error` : undefined;
  return (
    <Field label={label} hint={hint} error={error} errorId={errorId} htmlFor={fieldId}>
      <textarea
        id={fieldId}
        className={[styles.control, styles.textarea, className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        {...rest}
      />
    </Field>
  );
}

export interface ChoiceRowProps {
  name: string;
  value: string;
  label: string;
  description?: string;
  checked?: boolean;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

/** A single selectable row; radio semantics, full-row click target. */
export function ChoiceRow({
  name,
  value,
  label,
  description,
  checked,
  disabled,
  onChange,
}: ChoiceRowProps) {
  return (
    <label className={[styles.choice, disabled ? styles.disabled : ''].join(' ')}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange?.(value)}
        className={styles.radio}
      />
      <span className={styles.choiceText}>
        <span className={styles.choiceLabel}>{label}</span>
        {description ? <span className={styles.choiceDesc}>{description}</span> : null}
      </span>
    </label>
  );
}

export interface CheckboxProps {
  label: string;
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  name?: string;
}

export function Checkbox({ label, checked, disabled, onChange, name }: CheckboxProps) {
  return (
    <label className={[styles.checkbox, disabled ? styles.disabled : ''].join(' ')}>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
        className={styles.checkInput}
      />
      <span className={styles.choiceLabel}>{label}</span>
    </label>
  );
}
