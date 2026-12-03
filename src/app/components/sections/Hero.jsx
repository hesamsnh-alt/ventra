
import LocalizedLink from "@/app/components/i18n/LocalizedLink";

import LocalizedElement, {OriginalText} from "@/app/components/i18n/LocalizedElement";
import { ArrowUpRight } from "lucide-react";
import "./Hero.css";

export default function Hero() {
  return (
    <LocalizedElement as="section" className="hero">
      <LocalizedElement as="div" className="hero-overlay" />

      <LocalizedElement as="div" className="hero-content">
        <LocalizedElement as="p" className="hero-eyebrow">
          Construction estimating & project workspace
        </LocalizedElement>

        <LocalizedElement as="h1" className="hero-title">
          Turn Drawings into
          <LocalizedElement as="span">Client-Ready Quotations.</LocalizedElement>
        </LocalizedElement>

        <LocalizedElement as="p" className="hero-description">
          Review drawing quantities, build an editable BOQ, refine your costs and
          prepare a quotation with your company logo. Keep project schedules
          and reported progress in the same workspace.
        </LocalizedElement>

        <LocalizedElement as="div" className="hero-actions">
          <LocalizedElement as="a" href="/Ventra-One-Room-Takeoff.pdf" className="hero-primary-btn">
            View Sample Takeoff
            <ArrowUpRight size={18} aria-hidden="true" />
          </LocalizedElement>
          <LocalizedLink href="/fit-out-pilot" className="hero-secondary-btn">
            Request a Pilot
          </LocalizedLink>
        </LocalizedElement>

        <LocalizedElement as="div" className="hero-features">
          <LocalizedElement as="span">Plan analysis</LocalizedElement>
          <LocalizedElement as="span">Editable AED estimates</LocalizedElement>
          <LocalizedElement as="span">BOQ and quotations</LocalizedElement>
        </LocalizedElement>
      </LocalizedElement>
    </LocalizedElement>
  );
}
