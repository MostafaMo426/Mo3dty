import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { APP_NAME } from "@/lib/app-name";
import { translate } from "@/lib/i18n";
import { THEME_BOOT_SCRIPT } from "@/lib/theme-boot-script";
import { ThemeSwitch } from "@/components/theme-switch";
import { SiteNav } from "@/components/site-nav";
import { BrandMark } from "@/brand/brand-mark";

// The brand type pair: Plex Arabic for Arabic, Plex Sans for Latin.
// Self-hosted by next/font at build time — no runtime font request.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
});
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_NAME,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${plexArabic.variable} ${plexSans.variable}`}
    >
      <body>
        {/* Raw inline script: runs during HTML parsing, before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <header className="site-header">
          <BrandMark size={28} label={APP_NAME} />
          <SiteNav
            label={translate("ar", "nav.main")}
            menuLabel={translate("ar", "nav.menu")}
            closeLabel={translate("ar", "nav.close")}
            links={[
              { href: "/", label: translate("ar", "nav.home") },
              { href: "/design-system", label: translate("ar", "nav.designSystem") },
            ]}
          />
          <ThemeSwitch
            labels={{
              group: translate("ar", "theme.group"),
              light: translate("ar", "theme.light"),
              dark: translate("ar", "theme.dark"),
              system: translate("ar", "theme.system"),
            }}
          />
        </header>
        {children}
        <footer className="site-footer">
          <BrandMark size={18} />
          <span>{APP_NAME}</span>
        </footer>
      </body>
    </html>
  );
}
