
import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import LocalizedLink from "@/app/components/i18n/LocalizedLink";

export default function Quotation() {
  return (
    <LocalizedElement as="section" className="bg-[#070B14] py-24 text-white">
      <LocalizedElement as="div" className="mx-auto max-w-7xl px-6 lg:px-10">
        <LocalizedElement as="div" className="rounded-3xl border border-white/10 bg-white/[0.03] p-10">
          <LocalizedElement as="p" className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
            Manual Quotation
          </LocalizedElement>

          <LocalizedElement as="h2" className="mt-4 text-4xl font-bold">
            Turn BOQ into a professional quotation
          </LocalizedElement>

          <LocalizedElement as="p" className="mt-5 max-w-2xl text-slate-400">
            Add your own unit prices, labour cost, profit and VAT. Ventra will calculate totals and prepare a clean quotation.
          </LocalizedElement>

          <LocalizedLink
            href="/resources"
            className="mt-5 inline-block text-blue-300 underline underline-offset-4 hover:text-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            See the drawing-to-quotation workflow
          </LocalizedLink>
        </LocalizedElement>
      </LocalizedElement>
    </LocalizedElement>
  );
}