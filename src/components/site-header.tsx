// SiteHeader: the shared top bar — brand lockup, nav, language and theme
// switches and the account menu. Used by the [locale] layout and by
// global-not-found, which renders its own document and cannot use a
// layout. Server component; the interactive parts stay client islands.
import Link from "next/link";
import { Suspense } from "react";
import { APP_NAME } from "@/lib/app-name";
import { translate } from "@/lib/i18n";
import type { Locale, MessageKey } from "@/lib/i18n";
import { BrandMark } from "@/brand/brand-mark";
import { BrandWordmark } from "@/brand/brand-lockup";
import { ThemeSwitch } from "@/components/theme-switch";
import { LanguageSwitch } from "@/components/language-switch";
import { SiteNav } from "@/components/site-nav";
import { AccountMenu } from "@/components/account-menu";

export function SiteHeader({ locale }: { locale: Locale }) {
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
              { href: `${prefix}/owner`, label: t("nav.dashboard") },
              { href: `${prefix}/admin`, label: t("nav.admin") },
              { href: `${prefix}/design-system`, label: t("nav.designSystem") },
              { href: `${homeHref}?tour=first`, label: t("nav.help") },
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
          items={[
            { href: `${prefix}/listings?tour=client`, label: t("tour.replayClient") },
            { href: `${prefix}/owner?tour=owner`, label: t("tour.replayOwner") },
            { href: `${prefix}/admin?tour=admin`, label: t("tour.replayAdmin") },
          ]}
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
  );
}
