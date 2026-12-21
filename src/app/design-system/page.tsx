// /design-system — the living catalog of every shared component, kept as a
// real route for review in both themes and both directions.
import type { Metadata } from 'next';
import { translate } from '@/lib/i18n';
import { Gallery } from './gallery';

export const metadata: Metadata = {
  title: translate('ar', 'ds.title'),
};

export default function DesignSystemPage() {
  return <Gallery />;
}
