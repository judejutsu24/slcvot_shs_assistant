import { useState } from 'react';
import { AlertCircle, Check, Copy, RotateCw } from 'lucide-react';
import {
  formatMessageTime,
  parseInlineFormatting,
  parseMarkdownBlocks,
  type ChatMessageItem,
  type InlineSegment,
} from '../utils/chatHelpers';
import { SlcvCrest } from './Header';

interface ChatMessageProps {
  message: ChatMessageItem;
  onRetry?: () => void;
}

function renderInlineSegments(segments: InlineSegment[], keyPrefix: string) {
  return segments.map((seg, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (seg.type === 'bold') {
      return (
        <strong key={key} className="font-semibold text-slate-950">
          {seg.value}
        </strong>
      );
    }
    if (seg.type === 'italic') {
      return (
        <em key={key} className="italic text-slate-800">
          {seg.value}
        </em>
      );
    }
    if (seg.type === 'code') {
      return (
        <code
          key={key}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-[#0F2744]"
        >
          {seg.value}
        </code>
      );
    }
    return <span key={key}>{seg.value}</span>;
  });
}

function FormattedMarkdown({ text }: { text: string }) {
  const blocks = parseMarkdownBlocks(text);

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-slate-800">
      {blocks.map((block, index) => {
        const blockKey = `block-${index}`;
        if (block.type === 'heading') {
          if (block.level === 2) {
            return (
              <h2
                key={blockKey}
                className="font-display pt-1 text-base font-semibold text-[#0F2744]"
              >
                {renderInlineSegments(parseInlineFormatting(block.text), blockKey)}
              </h2>
            );
          }
          return (
            <h3 key={blockKey} className="pt-1 text-sm font-bold tracking-tight text-[#0F2744]">
              {renderInlineSegments(parseInlineFormatting(block.text), blockKey)}
            </h3>
          );
        }

        if (block.type === 'unordered-list') {
          return (
            <ul key={blockKey} className="list-disc space-y-1.5 pl-5 text-slate-700">
              {block.items.map((item, itemIdx) => (
                <li key={`${blockKey}-ul-${itemIdx}`}>
                  {renderInlineSegments(parseInlineFormatting(item), `${blockKey}-ul-${itemIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ordered-list') {
          return (
            <ol key={blockKey} className="list-decimal space-y-1.5 pl-5 text-slate-700">
              {block.items.map((item, itemIdx) => (
                <li key={`${blockKey}-ol-${itemIdx}`}>
                  {renderInlineSegments(parseInlineFormatting(item), `${blockKey}-ol-${itemIdx}`)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={blockKey}>
            {renderInlineSegments(parseInlineFormatting(block.text), blockKey)}
          </p>
        );
      })}
    </div>
  );
}

export function ChatMessage({ message, onRetry }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const timeLabel = formatMessageTime(message.timestamp);

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  };

  if (isUser) {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="max-w-[85%] rounded-2xl rounded-br-xs bg-[#0F2744] px-4 py-3 text-[15px] leading-relaxed text-white sm:max-w-[75%]">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <span className="px-1 font-mono text-[11px] tabular-nums text-slate-500">
          You · {timeLabel}
        </span>
      </div>
    );
  }

  if (message.isError) {
    return (
      <div className="flex items-start gap-3">
        <div className="mt-1 hidden shrink-0 sm:block">
          <SlcvCrest className="h-8 w-8" />
        </div>
        <div
          role="alert"
          className="max-w-[92%] rounded-2xl rounded-bl-xs border border-red-200 bg-red-50/90 px-4 py-3.5 text-sm text-red-900 sm:max-w-[82%]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <div className="space-y-2">
              <p className="font-medium leading-relaxed">{message.content}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Try again</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 hidden shrink-0 sm:block">
        <SlcvCrest className="h-8 w-8" />
      </div>

      <div className="flex max-w-[92%] flex-col gap-1 sm:max-w-[82%]">
        <div className="rounded-2xl rounded-bl-xs border border-slate-200 bg-white px-4 py-3.5 shadow-2xs">
          {message.isStreaming && !message.content ? (
            <div className="flex items-center gap-2 py-1 text-sm text-slate-500" aria-label="Preparing response">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="typing-bar inline-block h-3.5 w-1 rounded-xs bg-[#0F2744]" />
                <span className="typing-bar typing-bar-delay-1 inline-block h-3.5 w-1 rounded-xs bg-[#D97706]" />
                <span className="typing-bar typing-bar-delay-2 inline-block h-3.5 w-1 rounded-xs bg-[#0F2744]" />
              </span>
              <span>Preparing answer...</span>
            </div>
          ) : (
            <FormattedMarkdown text={message.content} />
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-1">
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            SLCV Assistant · {timeLabel}
          </span>
          {!message.isStreaming && message.content && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Response copied' : 'Copy response'}
              className="inline-flex min-h-[28px] items-center gap-1 rounded px-2 py-0.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-800">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
