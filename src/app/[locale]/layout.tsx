// Root layout for every locale: app/[locale] is the only route tree, so
// this layout owns <html> and reads params.locale to set lang/dir —
// Arabic (rtl) at the unprefixed routes, English (ltr) under /en.
// The header carries the brand lockup with its 2px yellow wordmark
// accent, the nav, the language and theme switches and the account
// menu; children render inside the shared page container.
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans } from "next/font/google";
import "../globals.css";
import { APP_NAME } from "@/lib/app-name";
import { translate } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n";
import { isLocale, LOCALES, pathForLocale } from "@/lib/locale";
import { THEME_BOOT_SCRIPT } from "@/lib/theme-boot-script";
import { BrandMark } from "@/brand/brand-mark";
import { ThemeSync } from "@/components/theme-sync";
import { SiteHeader } from "@/components/site-header";
import { RoleWalkthroughs } from "@/components/role-walkthroughs";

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

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const t = (key: MessageKey) => translate(locale, key);

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={`${plexArabic.variable} ${plexSans.variable}`}
    >
      <body>
        {/* Raw inline script: runs during HTML parsing, before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        {/* URL-data hooks (usePathname/useParams) must sit inside Suspense
            so dynamic routes can prerender under cacheComponents. */}
        <Suspense fallback={null}>
          <ThemeSync />
        </Suspense>
        <Suspense fallback={null}>
          <RoleWalkthroughs
            client={[
              {
                title: t("tour.client.s1.title"),
                body: t("tour.client.s1.body"),
                target: "browse-grid",
              },
              {
                title: t("tour.client.s2.title"),
                body: t("tour.client.s2.body"),
                target: "book-cta",
              },
              {
                title: t("tour.client.s3.title"),
                body: t("tour.client.s3.body"),
              },
              {
                title: t("tour.client.s4.title"),
                body: t("tour.client.s4.body"),
              },
            ]}
            owner={[
              {
                title: t("tour.owner.s1.title"),
                body: t("tour.owner.s1.body"),
                target: "earnings",
              },
              {
                title: t("tour.owner.s2.title"),
                body: t("tour.owner.s2.body"),
                target: "listings",
              },
              {
                title: t("tour.owner.s3.title"),
                body: t("tour.owner.s3.body"),
                target: "registry",
              },
              {
                title: t("tour.owner.s4.title"),
                body: t("tour.owner.s4.body"),
              },
            ]}
            admin={[
              {
                title: t("tour.admin.s1.title"),
                body: t("tour.admin.s1.body"),
                target: "admin-online-now",
              },
              {
                title: t("tour.admin.s2.title"),
                body: t("tour.admin.s2.body"),
                target: "admin-sections",
              },
              {
                title: t("tour.admin.s3.title"),
                body: t("tour.admin.s3.body"),
              },
              {
                title: t("tour.admin.s4.title"),
                body: t("tour.admin.s4.body"),
              },
            ]}
            labels={{
              skip: t("tour.skip"),
              back: t("tour.back"),
              next: t("tour.next"),
              done: t("tour.done"),
            }}
          />
        </Suspense>
        <SiteHeader locale={locale} />
        <div className="page-shell">{children}</div>
        <footer className="site-footer">
          <BrandMark size={18} />
          <span>{APP_NAME}</span>
          <Link className="site-footer__link" href={pathForLocale("/contact", locale)}>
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
