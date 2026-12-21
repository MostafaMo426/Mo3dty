// Splash: the brand mark large with the path-drawn wordmark beneath it.
import { APP_NAME } from "@/lib/app-name";
import { BrandMark } from "@/brand/brand-mark";
import { BrandWordmark } from "@/brand/brand-lockup";

export default function HomePage() {
  return (
    <main className="splash">
      <BrandMark size={96} label={APP_NAME} />
      <BrandWordmark variant="ar" height={44} />
    </main>
  );
}
