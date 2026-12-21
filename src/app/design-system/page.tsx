// /design-system — the living catalog of every shared component, kept as a
// real route for review in both themes and both directions.
import type { Metadata } from 'next';
import { APP_NAME } from '@/lib/app-name';
import { Gallery } from './gallery';

export const metadata: Metadata = {
  // The gallery's locale toggle is client-side; the tab title uses the
  // site's default locale until locale routing lands in task 1.9.
  title: APP_NAME,
};

export default function DesignSystemPage() {
  return <Gallery />;
}
