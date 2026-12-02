import { ArrowUpRight, BookOpen, ExternalLink, MapPin } from 'lucide-react';
import {
  QUICK_PROMPTS,
  SHS_STRANDS,
  SLCV_CAMPUS_INFO,
} from '../data/slcvKnowledge';
import type { ActiveSection } from './Header';

interface TopicSidebarProps {
  onSendPrompt: (prompt: string) => void;
  onNavigate: (section: ActiveSection) => void;
  isLoading: boolean;
}

export function TopicSidebar({ onSendPrompt, onNavigate, isLoading }: TopicSidebarProps) {
  return (
    <aside
      aria-label="SLCV Senior High School quick reference"
      className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 lg:h-[calc(100dvh-6.75rem)] lg:min-h-[500px] lg:overflow-y-auto"
    >
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0F2744]">
            Quick Inquiries
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Select a common question or explore Senior High School strands below.
          </p>

          <div className="mt-3 space-y-2">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={isLoading}
                onClick={() => onSendPrompt(item.prompt)}
                className="group flex w-full flex-col items-start rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-left transition-colors hover:border-[#0F2744]/40 hover:bg-slate-100/70 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="text-[10px] font-semibold tracking-wider text-[#B45309] uppercase">
                  {item.category}
                </span>
                <span className="mt-0.5 flex w-full items-center justify-between gap-2 text-xs font-medium leading-snug text-slate-800 group-hover:text-[#0F2744]">
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F2744]"
                    aria-hidden="true"
                  />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-700 uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[#0F2744]" aria-hidden="true" />
              <span>SHS Tracks & Strands</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('strands')}
              className="text-xs font-semibold text-[#0F2744] hover:underline"
            >
              View all
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {SHS_STRANDS.map((strand) => (
              <button
                key={strand.id}
                type="button"
                disabled={isLoading}
                onClick={() => onSendPrompt(strand.sampleQuestion)}
                className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left transition-colors hover:border-[#0F2744] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div className="text-xs font-bold text-[#0F2744]">{strand.code}</div>
                <div className="truncate text-[11px] text-slate-500">{strand.track}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 text-xs text-slate-600">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-slate-800">{SLCV_CAMPUS_INFO.institution}</p>
            <p className="mt-0.5 leading-relaxed">{SLCV_CAMPUS_INFO.address}</p>
          </div>
        </div>
        <a
          href={SLCV_CAMPUS_INFO.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[#0F2744] hover:underline"
        >
          <span>Official Portal ({SLCV_CAMPUS_INFO.websiteLabel})</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
