import { SquarePen } from 'lucide-react';

export type ActiveSection = 'assistant' | 'strands' | 'admissions' | 'campus';

interface HeaderProps {
  activeSection: ActiveSection;
  onSelectSection: (section: ActiveSection) => void;
  onNewChat: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveSection; label: string }> = [
  { id: 'assistant', label: 'Assistant' },
  { id: 'strands', label: 'SHS Strands' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'campus', label: 'Campus Info' },
];

export function SlcvCrest({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3L6 8.5V19.5C6 28.1 11.9 35.1 20 37.5C28.1 35.1 34 28.1 34 19.5V8.5L20 3Z"
        fill="#0F2744"
        stroke="#D97706"
        strokeWidth="1.75"
      />
      <path
        d="M20 10.5V27.5M12.5 14.5C15 13.8 17.7 14 20 15.3C22.3 14 25 13.8 27.5 14.5V25.5C25 24.8 22.3 25 20 26.2C17.7 25 15 24.8 12.5 25.5V14.5Z"
        stroke="#F8FAFC"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="8.2" r="1.4" fill="#F59E0B" />
    </svg>
  );
}

export function Header({ activeSection, onSelectSection, onNewChat }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left Zone: Brand Crest & Title */}
        <button
          type="button"
          onClick={() => onSelectSection('assistant')}
          className="flex min-h-[44px] items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2744]"
        >
          <SlcvCrest className="h-8 w-8 shrink-0" />
          <span className="font-display text-lg font-semibold tracking-tight text-[#0F2744] whitespace-nowrap sm:text-xl">
            SLCV SHS Assistant
          </span>
        </button>

        {/* Center Zone: Single-line Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative min-h-[40px] whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2744] ${
                  isActive
                    ? 'bg-slate-100 font-semibold text-[#0F2744]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F2744]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-1 h-0.5 bg-[#D97706]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Zone: Single Primary Action */}
        <button
          type="button"
          onClick={onNewChat}
          className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F2744] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1A3A63] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2744]"
        >
          <SquarePen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Mobile Navigation Bar */}
      <nav
        aria-label="Mobile section navigation"
        className="flex border-t border-slate-100 bg-slate-50/70 px-2 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex-1 whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-white font-semibold text-[#0F2744] shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-[#0F2744]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
