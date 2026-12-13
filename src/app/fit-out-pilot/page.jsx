import LocalizedElement from "@/app/components/i18n/LocalizedElement";
import WorkspacePage from "@/app/components/WorkspacePage";
import PilotForm from "./PilotForm";

export const metadata = {
  title: "Fit-Out Quantity Takeoff Sample & Pilot | Ventra",
  description: "View an illustrative flooring and ceiling takeoff PDF and request a one-drawing pilot for your fit-out estimating team.",
  alternates: {
    canonical: "https://charming-starship-05ddae.netlify.app/fit-out-pilot",
  },
};

export default function FitOutPilotPage() {
  return (
    <WorkspacePage title="Fit-out takeoff pilot">
      <LocalizedElement as="p">
        Review an illustrative flooring and ceiling takeoff, then tell us about one drawing you would like to evaluate. Please leave out confidential project details.
      </LocalizedElement>
      <LocalizedElement as="a" href="/Ventra-One-Room-Takeoff.pdf">
        View Sample Takeoff
      </LocalizedElement>
      <PilotForm />
    </WorkspacePage>
  );
}