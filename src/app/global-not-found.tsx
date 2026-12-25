// Global 404: Next serves this for any URL that matches no route — a
// missing listing (the proxy rewrites those here) and any unmatched
// in-locale path. Because the root layout lives under the dynamic
// [locale] segment, this file renders its own full document: same theme
// boot script, header, switches and footer as the shell. The locale comes
// from the x-mo3dty-locale request header the proxy sets (explicit URL
// locale wins), falling back to the locale cookie, then Arabic.
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { APP_NAME } from "@/lib/app-name";
import { translate } from "@/lib/i18n";
import type { Locale, MessageKey } from "@/lib/i18n";
import { isLocale, LOCALE_COOKIE, LOCALE_HEADER } from "@/lib/locale";
import { THEME_BOOT_SCRIPT } from "@/lib/theme-boot-script";
import { BrandMark } from "@/brand/brand-mark";
import { ThemeSync } from "@/components/theme-sync";
import { SiteHeader } from "@/components/site-header";
import { EmptyState } from "@/components/feedback";
import styles from "@/features/market/market.module.css";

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
};

// The 404 page reads request headers per request — it can never be a
// static shell, so it opts out of instant-navigation validation.
export const instant = false;

export default async function GlobalNotFound() {
  const headerStore = await headers();
  const cookieStore = await cookies();
  const raw =
    headerStore.get(LOCALE_HEADER) ??
    cookieStore.get(LOCALE_COOKIE)?.value ??
    "ar";
  const locale: Locale = isLocale(raw) ? raw : "ar";
  const t = (key: MessageKey) => translate(locale, key);
  const homeHref = locale === "en" ? "/en" : "/";

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={`${plexArabic.variable} ${plexSans.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <Suspense fallback={null}>
          <ThemeSync />
        </Suspense>
        <SiteHeader locale={locale} />
        <div className="page-shell">
          <EmptyState
            title={t("notFound.title")}
            description={t("notFound.desc")}
            action={
              <Link className={`${styles.ctaLink} lift-hover`} href={homeHref}>
                {t("notFound.action")}
              </Link>
            }
          />
        </div>
        <footer className="site-footer">
          <BrandMark size={18} />
          <span>{APP_NAME}</span>
          <Link
            className="site-footer__link"
            href={locale === "en" ? "/en/contact" : "/contact"}
          >
            {t("nav.contact")}
          </Link>
          <span className="site-footer__rights">{t("footer.rights")}</span>
        </footer>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
