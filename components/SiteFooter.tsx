import Link from "next/link";
import { CloudWiseMark, TempleDivider } from "./CelestialElements";

export default function SiteFooter() {
  return (
    <footer className="relative mt-20 border-t border-[#B79A6C]/30 bg-gradient-to-b from-[#F4F0E8] to-[#E7E0D5]/75">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <TempleDivider label="ABES Cloud Observatory" className="mb-10" />

        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <CloudWiseMark className="h-8 w-8" />
              <div>
                <p className="font-editorial text-2xl font-semibold tracking-[0.12em] text-[#20232A]">
                  CLOUDWISE
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
                  Service Model &amp; Cost Advisor
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#4E5861]">
              An architectural intelligence observatory for comparing cloud service models, 24-hour
              auto-scaling behavior, and multi-year on-premise break-even economics.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A5F34]">
              Sanctuaries
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#354D5C]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#71344F]">
                  Cloud Advisor
                </Link>
              </li>
              <li>
                <Link href="/how-we-decide" className="transition-colors hover:text-[#71344F]">
                  Methodology &amp; Formulas
                </Link>
              </li>
              <li>
                <Link href="/scenarios" className="transition-colors hover:text-[#71344F]">
                  Saved Scenarios &amp; Compare
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#71344F]">
                  About &amp; Architecture
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A5F34]">
              Rate Card Disclosure
            </h2>
            <p className="mt-3 rounded-xl border border-[#B79A6C]/35 bg-[#F9F7F2]/80 p-3.5 text-xs leading-relaxed text-[#4E5861]">
              All calculations use the <strong className="text-[#20232A]">illustrative, fictional ABES Cloud rate card</strong>{" "}
              defined in <code className="font-mono text-[#71344F]">lib/config.ts</code>. Figures
              are designed for transparent modeling in Indian Rupees (₹) and do not represent live
              AWS, Azure, or Google Cloud billing.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#4E5861]">
              <Link href="/api/health" className="underline decoration-[#B79A6C]/60 underline-offset-4 hover:text-[#71344F]">
                GET /api/health
              </Link>
              <span>·</span>
              <span>Problem 2 · Olympus × Aether</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
