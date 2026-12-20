import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { APP_NAME } from "@/lib/app-name";
import { translate } from "@/lib/i18n";
import { THEME_BOOT_SCRIPT } from "@/lib/theme-boot-script";
import { ThemeSwitch } from "@/components/theme-switch";

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_NAME,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {THEME_BOOT_SCRIPT}
        </Script>
        <header className="site-header">
          <span className="wordmark">{APP_NAME}</span>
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
      </body>
    </html>
  );
}
