
import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import { Suspense } from "react";
import PricingClient from "./PricingClient";

export const metadata = {
  title: "Pricing & Subscription | Ventra",
  description:
    "Review Ventra subscription details for construction estimating, editable bills of quantities, quotations, and project management.",
};

function PricingLoading() {
  return (
    <LocalizedElement as="main" className="vt-pricing vt-pricing--loading">
      <LocalizedElement as="div" className="vt-pricing__loader" />
      <LocalizedElement as="p">Loading Ventra pricing...</LocalizedElement>
    </LocalizedElement>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<PricingLoading />}>
      <PricingClient />
    </Suspense>
  );
}