
import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import WorkspacePage from "../components/WorkspacePage";export default function Page(){return <WorkspacePage title="About Ventra"><LocalizedElement as="p">Ventra combines project workspaces, drawing previews, quantity schedules, cost estimates and quotations. Engineers remain responsible for reviewing source dimensions and commercial quantities before approval.</LocalizedElement></WorkspacePage>}

export const metadata = {
  title: "About Ventra | Construction Estimating & BOQ Software",
  description:
    "Learn how Ventra brings drawing previews, bills of quantities, cost estimates and quotations into one construction project workspace.",
};
