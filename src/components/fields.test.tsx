// @vitest-environment happy-dom
// Field states: an error must mark the control invalid, link the message
// via aria-describedby, and a disabled control must not accept input.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input, TextArea } from './fields';

describe('Input', () => {
  it('associates its label with the control even without id or name', () => {
    render(<Input label="Name" />);
    const input = screen.getByLabelText('Name');
    expect(input).toBeTruthy();
    expect(input.id).not.toBe('');
  });

  it('marks the control invalid and describes it with the error text', () => {
    render(<Input label="Name" error="Required" />);
    const input = screen.getByLabelText('Name');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const describedBy = input.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    const error = document.getElementById(describedBy as string);
    expect(error?.textContent).toBe('Required');
  });

  it('disables the control', () => {
    render(<Input label="Name" disabled />);
    expect(screen.getByLabelText('Name')).toHaveProperty('disabled', true);
  });
});

describe('TextArea', () => {
  it('links label, control and error the same way', () => {
    render(<TextArea label="Notes" error="Too short" />);
    const area = screen.getByLabelText('Notes');
    expect(area.getAttribute('aria-invalid')).toBe('true');
    const error = document.getElementById(area.getAttribute('aria-describedby') as string);
    expect(error?.textContent).toBe('Too short');
  });
});
