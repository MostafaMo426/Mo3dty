// @vitest-environment happy-dom
// ListingFormScreen: the acceptance rules in a real render — an empty
// submit is refused and names every missing field, the photo grid shows
// six slots and a seventh file is refused with the reason.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import type { EquipmentType } from '@/domain/types/equipment-type';
import { ListingFormScreen } from './listing-form-screen';

const TYPE: EquipmentType = {
  id: 'type-1',
  slug: 'excavator',
  nameAr: 'حفار',
  nameEn: 'Excavator',
  descriptionAr: '',
  descriptionEn: '',
  photoUrl: null,
  proposedBy: 'admin',
  status: 'approved',
  rejectionReason: null,
  specFields: [
    { key: 'depth', label: 'Dig depth', unit: 'm', required: true },
  ],
  lowDemandFlaggedAt: null,
  createdAt: new Date('2025-01-01'),
};

function renderForm(types: EquipmentType[] = [TYPE]) {
  return render(<ListingFormScreen locale="en" types={types} />);
}

function submitForm(container: HTMLElement) {
  fireEvent.submit(container.querySelector('form')!);
}

/** Field-level errors and the issues box are all role=alert; join them. */
function allAlertText(): string {
  return screen
    .getAllByRole('alert')
    .map((node) => node.textContent ?? '')
    .join(' ');
}

beforeAll(() => {
  // happy-dom has no object-URL implementation; the slots only need a
  // stable string for previews in tests.
  URL.createObjectURL = () => 'blob:preview';
  URL.revokeObjectURL = () => {};
});

describe('ListingFormScreen', () => {
  it('refuses an empty submit and names every missing field', async () => {
    const { container } = renderForm();
    submitForm(container);
    await waitFor(() => expect(allAlertText().length).toBeGreaterThan(0));
    const alert = allAlertText();
    for (const label of [
      'Equipment type',
      'Listing title',
      'City',
      'Photos',
      'Price',
    ]) {
      expect(alert).toContain(label);
    }
  });

  it('shows the type spec fields once a type is picked', () => {
    renderForm();
    fireEvent.click(screen.getByRole('radio', { name: 'Excavator' }));
    expect(screen.getByLabelText(/Dig depth/)).toBeTruthy();
  });

  it('names a missing required spec field on submit', async () => {
    const { container } = renderForm();
    fireEvent.click(screen.getByRole('radio', { name: 'Excavator' }));
    fireEvent.change(screen.getByLabelText('Listing title'), {
      target: { value: 'CAT 320' },
    });
    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: 'Cairo' },
    });
    fireEvent.change(screen.getByLabelText('Price per day (EGP)'), {
      target: { value: '500' },
    });
    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, {
      target: { files: [new File(['a'], 'a.jpg', { type: 'image/jpeg' })] },
    });
    submitForm(container);
    await waitFor(() => expect(allAlertText()).toContain('Dig depth'));
  });

  it('shows six photo slots and refuses files beyond the limit', () => {
    const { container } = renderForm();
    expect(screen.getByText('0 of 6 photos')).toBeTruthy();
    const input = container.querySelector('input[type="file"]')!;
    const seven = Array.from(
      { length: 7 },
      (_, i) => new File(['x'], `p${i}.jpg`, { type: 'image/jpeg' }),
    );
    fireEvent.change(input, { target: { files: seven } });
    expect(screen.getByText('6 of 6 photos')).toBeTruthy();
    expect(
      screen.getByText(/at most 6 photos — the extra files were not added/),
    ).toBeTruthy();
  });
});
