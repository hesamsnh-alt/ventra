
import LocalizedLink from "@/app/components/i18n/LocalizedLink";

import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import Link from "next/link";import WorkspacePage from "../components/WorkspacePage";

export const metadata = {
  title: "Drawing to BOQ Workflow Guide | Ventra",
  description:
    "Follow Ventra’s workflow for reviewing drawings, editing bills of quantities, preparing estimates, and adding your company branding to a quotation.",
};

export default function Page(){return <WorkspacePage title="Workflow guide"><LocalizedElement as="ol"><LocalizedElement as="li"><LocalizedLink  href="/projects/new">Create a project</LocalizedLink></LocalizedElement><LocalizedElement as="li"><LocalizedLink  href="/tools/drawings">Upload and analyze drawings</LocalizedLink></LocalizedElement><LocalizedElement as="li"><LocalizedLink  href="/tools/model3d">Review the 3D preview</LocalizedLink>: check walls, doors, scale and furniture against your source.</LocalizedElement><LocalizedElement as="li"><LocalizedLink  href="/tools/boq">Review and edit BOQ quantities</LocalizedLink></LocalizedElement><LocalizedElement as="li"><LocalizedLink  href="/tools/estimate">Prepare the cost estimate</LocalizedLink></LocalizedElement><LocalizedElement as="li"><LocalizedLink  href="/tools/quotation">Edit a quotation and add your company logo and letterhead</LocalizedLink></LocalizedElement></LocalizedElement><LocalizedElement as="p">Image previews require human verification before quantities are used in a contract. CAD translation requires Autodesk credentials and a supported source file.</LocalizedElement><LocalizedLink  href="/support">Get support</LocalizedLink></WorkspacePage>}
