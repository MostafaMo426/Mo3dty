// Catch-all inside a locale: any unmatched in-locale path lands here and
// raises not-found, so the localized not-found boundary renders inside
// the shell instead of Next's unstyled default 404.
import { notFound } from 'next/navigation';

export default function LocaleCatchAll() {
  notFound();
}
