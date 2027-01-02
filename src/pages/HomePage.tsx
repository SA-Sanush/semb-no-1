import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Experience } from '../components/Experience';
import { HeroBuyBox } from '../components/HeroBuyBox';
import sembData from '../data/sembData.json';
import { type VariantId } from '../lib/pricing';
import { assetUrl } from '../lib/assetUrl';

interface HomePageProps {
  selectedVariant: VariantId;
  onSelectVariant: (id: VariantId) => void;
  onVerifiedPincode: (pin: string) => void;
  onBuyUpi: (variantId?: VariantId) => void;
  onBuyCod: (variantId?: VariantId) => void;
  onOpenUxNotes: () => void;
}

const SPEC_ROWS = [
  {
    label: 'MATERIAL',
    value: '1.4 mm Spun Brass, Hand-tinned Kalai Interior',
  },
  {
    label: 'PERFORATION',
    value: '0.8 mm Calibrated Gravity Grid',
  },
  {
    label: 'HEIGHT & WEIGHT',
    value: '17.0 cm, 540 g (200 ml) / 720 g (350 ml)',
  },
  {
    label: 'ORIGIN',
    value: 'Spun & Finished in Kumbakonam, Tamil Nadu',
  },
] as const;

const MAINTENANCE_FAQS = [
  {
    id: 'kalai',
    question: 'Why hand-tinned kalai inside?',
    answer:
      'Raw brass can react with acidic coffee oils over long steeps. A hand-tinned food-grade kalai interior protects flavor clarity, prevents metallic notes, and stays easy to rinse clean after every morning decoction.',
  },
  {
    id: 'gravity',
    question: 'How does zero-seal gravity extraction affect taste?',
    answer:
      'Without rubber gaskets or pressurized steam valves, boiling water settles slowly through the grounds at a steady rate. That gentle drip preserves rich oils, heavy body, and velvety crema while filtering out fine sediment.',
  },
] as const;

export function HomePage({
  selectedVariant,
  onSelectVariant,
  onVerifiedPincode,
  onBuyUpi,
  onBuyCod,
  onOpenUxNotes,
}: HomePageProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  useEffect(() => {
    document.title = `${sembData.brand.name} — ${sembData.brand.product} (Concept)`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        'content',
        'Semb No. 1 is a 1.4 mm spun brass, tin-lined South Indian filter coffee brewer concept with upfront UPI-first checkout and transparent pricing.',
      );
    }
  }, []);

  return (
    <div>
      {/* 0. Persistent 3D Semb Kaapi Hero → Exploded Anatomy → Morning Decoction Stage */}
      <Experience />

      {/* 1..2: Dark Espresso Buy-Box flowing directly into Warm Ivory Specifications & FAQ */}
      <div className="relative z-30 bg-[#F5F1E8]">
        {/* 1. Dark Espresso Buy-Box Band */}
        <HeroBuyBox
          selectedVariant={selectedVariant}
          onSelectVariant={onSelectVariant}
          onVerifiedPincode={onVerifiedPincode}
          onBuyUpi={onBuyUpi}
          onBuyCod={onBuyCod}
        />

        {/* 2. Warm Ivory Specifications & Maintenance Band */}
        <section
          id="specs"
          aria-label="Specifications and Maintenance"
          className="bg-[#F5F1E8] py-16 text-[#1C140E] md:py-20"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-12 px-6 md:px-12 lg:grid-cols-12 lg:gap-10 2xl:px-[88px]">
            {/* Left column: 01 / SPECIFICATIONS — SMB-01 */}
            <div className="lg:col-span-6">
              <p className="num-code text-[12px] tracking-[0.12em] text-[#5C4E41] uppercase">
                01 / Specifications — SMB-01
              </p>

              <dl className="mt-5 divide-y divide-[#1C140E]/15 border-t border-b border-[#1C140E]/15">
                {SPEC_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[150px_1fr] sm:items-baseline sm:gap-4"
                  >
                    <dt className="num-code text-[12px] tracking-[0.06em] text-[#5C4E41] uppercase">
                      {row.label}
                    </dt>
                    <dd className="text-[14.5px] font-medium text-[#1C140E] sm:text-right">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Middle column: 02 / ANATOMY & MAINTENANCE hairline accordion */}
            <div id="faq" className="lg:col-span-4">
              <p className="num-code text-[12px] tracking-[0.12em] text-[#5C4E41] uppercase">
                02 / Anatomy & Maintenance
              </p>

              <div className="mt-5 divide-y divide-[#1C140E]/15 border-t border-b border-[#1C140E]/15">
                {MAINTENANCE_FAQS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium text-[#1C140E] transition-colors hover:text-[#7A5B2B] focus-visible:outline-2 focus-visible:outline-[#7A5B2B]"
                      >
                        <span>{item.question}</span>
                        <Plus
                          className={`h-4 w-4 shrink-0 text-[#5C4E41] transition-transform duration-200 ${
                            isOpen ? 'rotate-45 text-[#1C140E]' : ''
                          }`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-4 text-[14px] leading-[1.6] text-[#4F4236]">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right column: Circular macro photo of the 0.8 mm perforated brass grid */}
            <figure className="flex flex-col items-center justify-center pt-2 lg:col-span-2 lg:pt-8">
              <div className="h-[136px] w-[136px] overflow-hidden rounded-full border border-[#1C140E]/15 bg-[#E6DDD0]">
                <img
                  src={assetUrl('frames/thumb-filter-base.webp')}
                  alt="Macro overhead view of the 0.8 mm perforated brass gravity grid"
                  width={1200}
                  height={1200}
                  loading="lazy"
                  className="h-full w-full scale-110 object-cover mix-blend-multiply"
                />
              </div>
              <figcaption className="mt-3 text-center font-mono text-[10.5px] tracking-[0.08em] text-[#5C4E41] uppercase">
                Macro — 0.8 mm Perforations
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Quiet single-line footer strip */}
        <footer className="border-t border-[#1C140E]/15 bg-[#F5F1E8] px-6 py-5 text-center text-[12px] text-[#5C4E41]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            <span>
              Semb Build Notes — Concept hardware by S A Sanush [SA][SK]
            </span>
            <span className="text-[#1C140E]/25" aria-hidden="true">|</span>
            <span>Handcrafted in India</span>
            <span className="text-[#1C140E]/25" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={onOpenUxNotes}
              className="underline decoration-[#1C140E]/25 underline-offset-4 hover:text-[#1C140E]"
            >
              UX Notes
            </button>
            <Link
              to="/privacy"
              className="hover:text-[#1C140E]"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="hover:text-[#1C140E]"
            >
              Terms
            </Link>
            <Link
              to="/refund"
              className="hover:text-[#1C140E]"
            >
              Refunds
            </Link>
            <Link
              to="/contact"
              className="hover:text-[#1C140E]"
            >
              Contact
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
