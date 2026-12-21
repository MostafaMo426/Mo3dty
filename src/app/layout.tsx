import type { Metadata } from "next";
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
        {/* Raw inline script: runs during HTML parsing, before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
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
