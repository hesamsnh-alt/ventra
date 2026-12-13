
import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import DemoClient from "./DemoClient";
import "./demo.css";

export const metadata = {
  title: "Fit-Out Estimating Demo for UAE Teams | Ventra",
  description:
    "Explore Ventra’s sample workflow for reviewing drawings, checking BOQ quantities and discussing unit rates. Request a free demo for your fit-out team.",
  alternates: {
    canonical: "https://charming-starship-05ddae.netlify.app/demo",
  },
};

export default function DemoPage() {
  return (
    <>
      <Header />
      <LocalizedElement as="main" className="vt-demo-page">
        <DemoClient />
      </LocalizedElement>
      <Footer />
    </>
  );
}
