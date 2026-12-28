
import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import Hero from "./components/sections/Hero";
import ProjectOverview from "./components/ProjectOverview";
import Workflow from "./components/Workflow";
import Features from "./components/sections/Features";
import Quotation from "./components/sections/Quotation";
import Toolbox from "./components/Toolbox";

export default function Home() {
  return (
    <>
      <Header />
<a href="/dashboard/iran" lang="fa" style={{position:"fixed",bottom:22,left:16,zIndex:9999,background:"#ffd400",color:"#121212",padding:"10px 16px",borderRadius:24,fontWeight:700,whiteSpace:"nowrap"}}>🇮🇷 ایران</a>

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
