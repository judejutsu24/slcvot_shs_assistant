import { useState } from 'react';
import {
  ArrowRight,
  CheckSquare,
  ExternalLink,
  GraduationCap,
  MapPin,
  Square,
} from 'lucide-react';
import {
  ADMISSION_DOCUMENTS,
  ADMISSION_STEPS,
  SHS_STRANDS,
  SLCV_CAMPUS_INFO,
} from '../data/slcvKnowledge';

const REAL_CAMPUS_PHOTO_URL = '/assets/slcv-campus.jpg';

export function StrandsDirectoryView({
  onAskAboutStrand,
}: {
  onAskAboutStrand: (question: string) => void;
}) {
  const [filter, setFilter] = useState<'ALL' | 'Academic Track' | 'TVL Track'>('ALL');

  const visibleStrands =
    filter === 'ALL' ? SHS_STRANDS : SHS_STRANDS.filter((s) => s.track === filter);

  return (
    <section aria-labelledby="strands-heading" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B45309] uppercase">
            Curriculum Guide · Grades 11 & 12
          </p>
          <h1
            id="strands-heading"
            className="font-display mt-1 text-2xl font-bold text-[#0F2744] sm:text-3xl"
          >
            Senior High School Tracks &amp; Strands
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Explore the Senior High School pathways at St. Louis College of Valenzuela and ask the
            assistant to compare subjects or college readiness options.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tracks">
          {(['ALL', 'Academic Track', 'TVL Track'] as const).map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0F2744] bg-[#0F2744] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {option === 'ALL' ? 'All Strands' : option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {visibleStrands.map((strand) => (
          <article
            key={strand.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
          >
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-xl font-bold text-[#0F2744]">
                  {strand.code}
                </span>
                <span className="text-xs font-semibold tracking-wide text-[#B45309] uppercase">
                  {strand.track}
                </span>
              </div>
              <h2 className="mt-1 text-base font-semibold text-slate-900">{strand.name}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{strand.focus}</p>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-700">Best suited for</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{strand.idealFor}</p>
              </div>

              <div className="mt-3">
                <p className="text-xs font-semibold text-slate-700">Common college pathways</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {strand.collegePaths.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-2">
              <button
                type="button"
                onClick={() => onAskAboutStrand(strand.sampleQuestion)}
                className="inline-flex min-h-[42px] w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F2744] transition-colors hover:border-[#0F2744] hover:bg-[#0F2744] hover:text-white"
              >
                <span>Ask Assistant about {strand.code}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AdmissionsGuideView({
  onAskAdmissions,
}: {
  onAskAdmissions: (question: string) => void;
}) {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const toggleDoc = (doc: string) => {
    setCheckedDocs((prev) => ({ ...prev, [doc]: !prev[doc] }));
  };

  const completedCount = ADMISSION_DOCUMENTS.filter((d) => checkedDocs[d]).length;

  return (
    <section aria-labelledby="admissions-heading" className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold tracking-wider text-[#B45309] uppercase">
          Enrollment & Voucher Readiness
        </p>
        <h1
          id="admissions-heading"
          className="font-display mt-1 text-2xl font-bold text-[#0F2744] sm:text-3xl"
        >
          Grade 11 &amp; Transferee Admissions Guide
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
          Prepare your enrollment requirements ahead of time and verify current submission dates
          with the SLCV Registrar and Admissions Office.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-[#0F2744]">
            Enrollment Process
          </h2>
          <div className="space-y-3">
            {ADMISSION_STEPS.map((step) => (
              <div
                key={step.number}
                className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <span className="font-mono text-sm font-semibold text-[#B45309] tabular-nums">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#0F2744]">
                Document Checklist
              </h2>
              <span className="font-mono text-xs font-medium tabular-nums text-slate-600">
                {completedCount}/{ADMISSION_DOCUMENTS.length} ready
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Track the records you already have prepared before visiting campus.
            </p>

            <ul className="mt-4 space-y-2">
              {ADMISSION_DOCUMENTS.map((doc) => {
                const isChecked = Boolean(checkedDocs[doc]);
                return (
                  <li key={doc}>
                    <button
                      type="button"
                      onClick={() => toggleDoc(doc)}
                      aria-pressed={isChecked}
                      className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                        isChecked
                          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100/70'
                      }`}
                    >
                      {isChecked ? (
                        <CheckSquare
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      )}
                      <span className={isChecked ? 'font-medium line-through opacity-85' : 'font-medium'}>
                        {doc}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() =>
                onAskAdmissions(
                  'What are the admission steps and voucher requirements for Grade 11 and transferees at SLCV Senior High School?',
                )
              }
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F2744] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1A3A63]"
            >
              <span>Ask Admissions Question in Chat</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CampusInfoView({
  onOpenAssistant,
}: {
  onOpenAssistant: (question?: string) => void;
}) {
  return (
    <section aria-labelledby="campus-heading" className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Hero with real SLCV campus background photo */}
        <div className="relative flex min-h-[260px] flex-col justify-end overflow-hidden bg-[#0F2744] p-6 sm:min-h-[320px] sm:p-8">
          <img
            src={REAL_CAMPUS_PHOTO_URL}
            alt="St. Louis College of Valenzuela campus in Maysan, Valenzuela City"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0F2744]/92 via-[#0F2744]/78 to-[#0F2744]/55 backdrop-blur-[1px]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0F2744]/90 via-transparent to-[#0F2744]/25"
          />

          <div className="relative z-10 max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
              {SLCV_CAMPUS_INFO.department} · {SLCV_CAMPUS_INFO.gradesCovered}
            </p>
            <h1
              id="campus-heading"
              className="font-display text-2xl font-bold text-white sm:text-4xl"
            >
              {SLCV_CAMPUS_INFO.institution}
            </h1>
            <p className="text-sm leading-relaxed text-slate-100 sm:text-base">
              Located in Valenzuela City, St. Louis College of Valenzuela provides DepEd-aligned
              Senior High School education designed to prepare learners for college degree
              programs, technical certification, and responsible citizenship.
            </p>
          </div>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-12">
          <div className="flex flex-wrap items-center gap-3 lg:col-span-8">
            <button
              type="button"
              onClick={() =>
                onOpenAssistant(
                  'Tell me about student life, campus facilities, and programs at SLCV Senior High School.',
                )
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F2744] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1A3A63]"
            >
              <span>Ask About Campus Life</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href={SLCV_CAMPUS_INFO.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F2744] transition-colors hover:bg-slate-50"
            >
              <span>Visit {SLCV_CAMPUS_INFO.websiteLabel}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-5 text-sm lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
              <div>
                <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Campus Address
                </h2>
                <p className="mt-1 font-medium text-slate-800">{SLCV_CAMPUS_INFO.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <GraduationCap
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2744]"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Subsidies & Support
                </h2>
                <p className="mt-1 font-medium text-slate-800">
                  {SLCV_CAMPUS_INFO.voucherSupport}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
