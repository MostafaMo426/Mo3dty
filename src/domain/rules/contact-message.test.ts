// Contact-message rule: required fields, email format, the honeypot
// check and the payload shape posted to the form endpoint.
import { describe, expect, it } from 'vitest';
import {
  buildContactPayload,
  isHoneypotFilled,
  validateContactMessage,
} from './contact-message';

const valid = {
  name: 'Visitor',
  email: 'visitor@example.com',
  subject: 'Question',
  message: 'Hello there',
};

describe('validateContactMessage', () => {
  it('accepts a complete valid message', () => {
    expect(validateContactMessage(valid)).toEqual([]);
  });

  it('requires every field', () => {
    const issues = validateContactMessage({
      name: '  ',
      email: '',
      subject: '',
      message: '   ',
    });
    expect(issues).toEqual([
      { field: 'name', code: 'required' },
      { field: 'email', code: 'required' },
      { field: 'subject', code: 'required' },
      { field: 'message', code: 'required' },
    ]);
  });

  it('rejects a malformed email but accepts a valid one', () => {
    expect(
      validateContactMessage({ ...valid, email: 'not-an-email' }),
    ).toEqual([{ field: 'email', code: 'invalidEmail' }]);
    expect(
      validateContactMessage({ ...valid, email: ' a@b.co ' }),
    ).toEqual([]);
  });

  it('rejects fields over their length cap', () => {
    const issues = validateContactMessage({
      ...valid,
      name: 'x'.repeat(121),
      email: `${'a'.repeat(250)}@b.co`,
      subject: 'x'.repeat(201),
      message: 'x'.repeat(5001),
    });
    expect(issues).toEqual([
      { field: 'name', code: 'tooLong' },
      { field: 'email', code: 'tooLong' },
      { field: 'subject', code: 'tooLong' },
      { field: 'message', code: 'tooLong' },
    ]);
  });
});

describe('isHoneypotFilled', () => {
  it('is true only when the trap holds text', () => {
    expect(isHoneypotFilled({ ...valid, honeypot: 'spam' })).toBe(true);
    expect(isHoneypotFilled({ ...valid, honeypot: '  ' })).toBe(false);
    expect(isHoneypotFilled(valid)).toBe(false);
  });
});

describe('buildContactPayload', () => {
  it('sends the four fields trimmed plus _replyto', () => {
    expect(
      buildContactPayload({
        name: '  Visitor  ',
        email: ' visitor@example.com ',
        subject: ' Hi ',
        message: ' There ',
      }),
    ).toEqual({
      name: 'Visitor',
      email: 'visitor@example.com',
      subject: 'Hi',
      message: 'There',
      _replyto: 'visitor@example.com',
    });
  });
});
