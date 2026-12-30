// @vitest-environment happy-dom
// ContactForm: required-field and email validation with inline
// localized errors, JSON POST to the Formspree endpoint including
// _replyto, the honest unavailable state when no endpoint is
// configured, the success clear-and-confirm path, the failure path
// that points at email, and the honeypot that silently drops bots.
// fetch is always stubbed — no test ever calls a real endpoint.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from './contact-form';
import type { ContactFormLabels } from './contact-form';

const labels: ContactFormLabels = {
  name: 'Your name',
  email: 'Your email',
  subject: 'Subject',
  message: 'Message',
  submit: 'Send message',
  submitting: 'Sending…',
  success: 'Message sent — we will get back to you soon.',
  error: 'Something went wrong — please email us directly at:',
  unavailable: 'The form is not available right now — please email us at:',
  required: 'This field is required',
  invalidEmail: 'Enter a valid email address',
  tooLong: 'This field is too long',
  honeypot: 'Leave this field empty',
};

const ENDPOINT = 'https://formspree.io/f/test-form';
const EMAIL = 'safymo81@gmail.com';

function renderForm(endpoint: string | null = ENDPOINT) {
  return render(<ContactForm endpoint={endpoint} email={EMAIL} labels={labels} />);
}

function fillAll() {
  fireEvent.change(screen.getByLabelText('Your name'), {
    target: { value: 'Mostafa' },
  });
  fireEvent.change(screen.getByLabelText('Your email'), {
    target: { value: 'visitor@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Subject'), {
    target: { value: 'Excavator rental' },
  });
  fireEvent.change(screen.getByLabelText('Message'), {
    target: { value: 'Is the CAT 320 available next week?' },
  });
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: labels.submit }));
}

describe('ContactForm', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the unavailable notice and keeps submit disabled without an endpoint', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    renderForm(null);

    expect(screen.getByText(/not available right now/)).toBeTruthy();
    expect(screen.getByRole('link', { name: EMAIL })).toBeTruthy();
    const button = screen.getByRole('button', { name: labels.submit });
    expect((button as HTMLButtonElement).disabled).toBe(true);

    // Even a forced submit must not pretend to send.
    fillAll();
    fireEvent.submit(button.closest('form')!);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.queryByText(/Message sent/)).toBeNull();
  });

  it('flags every empty required field and sends nothing', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    renderForm();

    submit();

    expect(screen.getAllByText(labels.required)).toHaveLength(4);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('flags a malformed email with the email-specific error', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    renderForm();

    fireEvent.change(screen.getByLabelText('Your name'), {
      target: { value: 'Mostafa' },
    });
    fireEvent.change(screen.getByLabelText('Your email'), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(screen.getByLabelText('Subject'), {
      target: { value: 'Hi' },
    });
    fireEvent.change(screen.getByLabelText('Message'), {
      target: { value: 'Hello' },
    });
    submit();

    expect(screen.getByText(labels.invalidEmail)).toBeTruthy();
    expect(screen.queryByText(labels.required)).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('clears a field error as soon as the field is edited', () => {
    renderForm();
    submit();
    expect(screen.getAllByText(labels.required)).toHaveLength(4);

    fireEvent.change(screen.getByLabelText('Your name'), {
      target: { value: 'Mostafa' },
    });
    expect(screen.getAllByText(labels.required)).toHaveLength(3);
  });

  it('posts the four fields plus _replyto and confirms on success', async () => {
    const fetchSpy = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchSpy);
    renderForm();
    fillAll();
    submit();

    expect(await screen.findByText(/Message sent/)).toBeTruthy();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(ENDPOINT);
    expect(init.method).toBe('POST');
    const body = JSON.parse(String(init.body));
    expect(body).toEqual({
      name: 'Mostafa',
      email: 'visitor@example.com',
      subject: 'Excavator rental',
      message: 'Is the CAT 320 available next week?',
      _replyto: 'visitor@example.com',
    });

    // Success clears the fields.
    expect((screen.getByLabelText('Your name') as HTMLInputElement).value).toBe('');
  });

  it('shows the email fallback when the post fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    renderForm();
    fillAll();
    submit();

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText(/Something went wrong/)).toBeTruthy();
    expect(screen.getByRole('link', { name: EMAIL })).toBeTruthy();
  });

  it('treats a non-OK response as a failure too', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );
    renderForm();
    fillAll();
    submit();

    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  });

  it('silently ignores a submission with the honeypot filled', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    renderForm();
    fillAll();
    fireEvent.change(document.getElementById('contact-website')!, {
      target: { value: 'http://spam.example' },
    });
    submit();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.queryByText(/Message sent/)).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
