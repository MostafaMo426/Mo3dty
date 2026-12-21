// Root layout for every locale: app/[locale] is the only route tree, so
// this layout owns <html> and reads params.locale to set lang/dir —
// Arabic (rtl) at the unprefixed routes, English (ltr) under /en.
// The header carries the brand lockup with its 2px yellow wordmark
// accent, the nav, the language and theme switches and the account
// menu; children render inside the shared page container.
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans } from "next/font/google";
import "../globals.css";
import { APP_NAME } from "@/lib/app-name";
import { translate } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n";
import { isLocale, LOCALES } from "@/lib/locale";
import { THEME_BOOT_SCRIPT } from "@/lib/theme-boot-script";
import { BrandMark } from "@/brand/brand-mark";
import { BrandWordmark } from "@/brand/brand-lockup";
import { ThemeSwitch } from "@/components/theme-switch";
import { ThemeSync } from "@/components/theme-sync";
import { LanguageSwitch } from "@/components/language-switch";
import { SiteNav } from "@/components/site-nav";
import { AccountMenu } from "@/components/account-menu";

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
  const prefix = locale === "en" ? "/en" : "";
  const homeHref = prefix === "" ? "/" : prefix;
  const langLabels = {
    group: t("lang.group"),
    names: { ar: t("lang.arabic"), en: t("lang.english") },
  };
  const themeLabels = {
    group: t("theme.group"),
    light: t("theme.light"),
    dark: t("theme.dark"),
    system: t("theme.system"),
  };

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
        <header className="site-header">
          <Link href={homeHref} className="brand-lockup" aria-label={APP_NAME}>
            <BrandMark size={26} label={APP_NAME} />
            <span className="brand-wordmark" aria-hidden="true">
              <BrandWordmark
                variant={locale === "ar" ? "ar" : "latin"}
                height={20}
              />
            </span>
          </Link>
          <div className="header-controls">
            <Suspense fallback={null}>
              <SiteNav
                label={t("nav.main")}
                menuLabel={t("nav.menu")}
                closeLabel={t("nav.close")}
                links={[
                  { href: homeHref, label: t("nav.home") },
                  { href: `${prefix}/listings`, label: t("nav.browse") },
                  { href: `${prefix}/design-system`, label: t("nav.designSystem") },
                ]}
                sheetExtra={
                  <div className="sheet-preferences">
                    <div className="sheet-pref">
                      <span className="sheet-pref__label">{t("lang.group")}</span>
                      <Suspense fallback={null}>
                        <LanguageSwitch locale={locale} labels={langLabels} />
                      </Suspense>
                    </div>
                    <div className="sheet-pref">
                      <span className="sheet-pref__label">{t("theme.group")}</span>
                      <ThemeSwitch labels={themeLabels} />
                    </div>
                  </div>
                }
              />
            </Suspense>
            <Suspense fallback={null}>
              <LanguageSwitch locale={locale} labels={langLabels} />
            </Suspense>
            <ThemeSwitch labels={themeLabels} />
            <AccountMenu
              user={null}
              labels={{
                title: t("account.menu"),
                trigger: t("account.menu"),
                signIn: t("account.signIn"),
                signUp: t("account.signUp"),
                signInHref: `${prefix}/login`,
                signUpHref: `${prefix}/signup`,
                close: t("nav.close"),
              }}
            />
          </div>
        </header>
        <div className="page-shell">{children}</div>
        <footer className="site-footer">
          <BrandMark size={18} />
          <span>{APP_NAME}</span>
          <span className="site-footer__rights">{t("footer.rights")}</span>
        </footer>
      </body>
    </html>
  );
}
