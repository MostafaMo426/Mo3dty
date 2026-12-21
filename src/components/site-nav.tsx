// SiteNav: the header navigation. Inline links from the 1024px band
// (64em) up; below it they collapse into a Sheet behind a menu button.
// Links and labels arrive via props — the shell stays route-agnostic.
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from './button';
import { Sheet } from './sheet';
import styles from './site-nav.module.css';

export interface NavLink {
  href: string;
  label: string;
}

export interface SiteNavProps {
  links: NavLink[];
  /** Accessible name for the nav landmark and the menu button. */
  label: string;
  menuLabel: string;
  closeLabel: string;
}

export function SiteNav({ links, label, menuLabel, closeLabel }: SiteNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <nav className={styles.nav} aria-label={label}>
        <ul className={styles.list}>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={styles.link}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <Button
          variant="ghost"
          className={styles.menuButton}
          onClick={() => setMenuOpen(true)}
          aria-label={menuLabel}
          aria-expanded={menuOpen}
        >
          {menuLabel}
        </Button>
      </nav>
      <Sheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={label}
        closeLabel={closeLabel}
      >
        <ul className={styles.sheetList}>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={styles.link} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
