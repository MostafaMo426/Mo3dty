// Splash: the brand mark large with the path-drawn wordmark beneath it.
// The wordmark follows the route locale — Arabic paths at /, Latin at /en.
import { APP_NAME } from "@/lib/app-name";
import { BrandMark } from "@/brand/brand-mark";
import { BrandWordmark } from "@/brand/brand-lockup";

export default async function HomePage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <main className="splash">
      <BrandMark size={96} label={APP_NAME} />
      <BrandWordmark variant={locale === "en" ? "latin" : "ar"} height={44} />
    </main>
  );
}
