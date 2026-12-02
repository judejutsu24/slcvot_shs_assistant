import { useRef, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { MAX_USER_PROMPT_LENGTH } from '../utils/chatHelpers';

interface ChatInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  validationError?: string | null;
}

export function ChatInput({
  value,
  onChange,
  onSubmit,
  isLoading,
  validationError,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isLoading) {
      onSubmit();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isLoading && value.trim().length > 0) {
        onSubmit();
      }
    }
  };

  const canSend = !isLoading && value.trim().length > 0 && value.length <= MAX_USER_PROMPT_LENGTH;
  const showCharHint = value.length > 1400;

  return (
    <form
      onSubmit={handleFormSubmit}
      className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6 sm:py-4"
    >
      {validationError && (
        <p role="alert" className="mb-2 text-xs font-medium text-red-700">
          {validationError}
        </p>
      )}

      <div className="flex items-end gap-2.5 rounded-xl border border-slate-300 bg-slate-50/70 p-2 transition-colors focus-within:border-[#0F2744] focus-within:bg-white">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            handleResize();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask about SLCV SHS..."
          aria-label="Ask a question about SLCV Senior High School"
          maxLength={MAX_USER_PROMPT_LENGTH + 50}
          disabled={isLoading}
          className="max-h-36 min-h-[42px] flex-1 resize-none bg-transparent px-2 py-2 text-[15px] leading-snug text-slate-900 placeholder:text-slate-500 focus:outline-none disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label={isLoading ? 'Sending message' : 'Send message'}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0F2744] text-white transition-colors hover:bg-[#1A3A63] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2744]"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>Press Enter to send · Shift + Enter for a new line</span>
        {showCharHint && (
          <span
            className={`font-mono tabular-nums ${
              value.length > MAX_USER_PROMPT_LENGTH ? 'font-semibold text-red-700' : 'text-slate-500'
            }`}
          >
            {value.length}/{MAX_USER_PROMPT_LENGTH}
          </span>
        )}
      </div>
    </form>
  );
}
