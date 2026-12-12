
import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import Hero from "./components/sections/Hero";
import ProjectOverview from "./components/ProjectOverview";
import Workflow from "./components/Workflow";
import Features from "./components/sections/Features";
import Quotation from "./components/sections/Quotation";
import Toolbox from "./components/Toolbox";

export const metadata = {
  title: "Fit-Out Estimating & Editable BOQ for UAE | Ventra",
  description:
    "Review fit-out drawings, edit your BOQ, apply your team’s rates in AED, and prepare branded quotations. Book a free Ventra demo for your UAE estimating team.",
  alternates: {
    canonical: "https://charming-starship-05ddae.netlify.app/",
  },
};

export default function Home() {
  return (
    <>
      <Header />

      <LocalizedElement as="main">
        
        <Hero />
        <ProjectOverview />
        <Workflow />
        <Toolbox />
        <Features />
        <Quotation />
      </LocalizedElement><Footer />
    </>
  );
}
