import { fontVariables } from "./fonts";
import { About, PackingTape, SiteHeader, Tools, TrackingHistory } from "./sections";
import { ShippingLabel } from "./shipping-label";
import { Tour } from "./tour";
import styles from "./unboxing.module.css";

export function UnboxingPage() {
  return (
    <div id="top" data-unboxing className={`${styles.page} ${fontVariables}`}>
      <SiteHeader />
      <main>
        <Tour />
        <PackingTape />
        <About />
        <Tools />
        <TrackingHistory />
        <ShippingLabel />
      </main>
    </div>
  );
}
