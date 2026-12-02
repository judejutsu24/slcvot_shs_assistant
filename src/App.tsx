import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookMarked, ChevronDown, ChevronUp } from 'lucide-react';
import { ChatInput } from './components/ChatInput';
import { ChatMessage } from './components/ChatMessage';
import { Header, SlcvCrest, type ActiveSection } from './components/Header';
import {
  AdmissionsGuideView,
  CampusInfoView,
  StrandsDirectoryView,
} from './components/InfoViews';
import { TopicSidebar } from './components/TopicSidebar';
import { SLCV_CAMPUS_INFO, WELCOME_SUGGESTIONS } from './data/slcvKnowledge';
import {
  buildGeminiHistory,
  classifyChatError,
  validateUserPrompt,
  type ChatMessageItem,
} from './utils/chatHelpers';

const REAL_CAMPUS_PHOTO_URL = '/assets/slcv-campus.jpg';

function createMessageId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('assistant');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileTopicsOpen, setIsMobileTopicsOpen] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (activeSection === 'assistant') {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, activeSection]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setMessages([]);
    setInputValue('');
    setValidationError(null);
    setIsLoading(false);
    setActiveSection('assistant');
  };

  const sendMessage = async (rawPrompt: string, baseHistory?: ChatMessageItem[]) => {
    if (isLoading) return;

    const validation = validateUserPrompt(rawPrompt);
    if (!validation.valid) {
      setValidationError(validation.error ?? 'Please enter a valid question.');
      return;
    }

    setValidationError(null);
    setActiveSection('assistant');
    setIsMobileTopicsOpen(false);

    const priorMessages = baseHistory ?? messages;
    const historyPayload = buildGeminiHistory(priorMessages);

    const userMsg: ChatMessageItem = {
      id: createMessageId('user'),
      role: 'user',
      content: validation.sanitized,
      timestamp: Date.now(),
    };

    const assistantMsgId = createMessageId('assistant');
    const placeholderAssistant: ChatMessageItem = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
    };

    setMessages([...priorMessages, userMsg, placeholderAssistant]);
    if (!baseHistory && rawPrompt === inputValue) {
      setInputValue('');
    }
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: validation.sanitized,
          history: historyPayload,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errPayload: { error?: string; code?: string } = {};
        try {
          errPayload = (await response.json()) as { error?: string; code?: string };
        } catch {
          // Non-JSON error body
        }
        const friendly = classifyChatError(response.status, errPayload.code, errPayload.error);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: friendly, isStreaming: false, isError: true }
              : m,
          ),
        );
        return;
      }

      if (!response.body) {
        throw new Error('Response stream unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, { stream: true });
        const events = sseBuffer.split('\n\n');
        sseBuffer = events.pop() ?? '';

        for (const eventChunk of events) {
          const lines = eventChunk.split('\n');
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const jsonText = line.slice(6).trim();
            if (!jsonText) continue;

            let parsed: { text?: string; done?: boolean; error?: string; code?: string };
            try {
              parsed = JSON.parse(jsonText) as {
                text?: string;
                done?: boolean;
                error?: string;
                code?: string;
              };
            } catch {
              continue;
            }

            if (parsed.error) {
              const friendly = classifyChatError(500, parsed.code, parsed.error);
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: friendly, isStreaming: false, isError: true }
                    : m,
                ),
              );
              return;
            }

            if (parsed.text) {
              accumulatedText += parsed.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: accumulatedText } : m,
                ),
              );
            }
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content:
                  accumulatedText.trim() ||
                  'I did not receive a complete answer. Please try asking again.',
                isStreaming: false,
                isError: !accumulatedText.trim(),
              }
            : m,
        ),
      );
    } catch (error) {
      if ((error as { name?: string })?.name === 'AbortError') {
        return;
      }
      const friendly = classifyChatError(0);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? { ...m, content: friendly, isStreaming: false, isError: true }
            : m,
        ),
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsLoading(false);
    }
  };

  const handleRetryFromIndex = (errorIndex: number) => {
    if (isLoading) return;
    const preceding = messages.slice(0, errorIndex);
    const lastUserIndex = [...preceding].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIndex === -1) return;
    const actualUserIdx = preceding.length - 1 - lastUserIndex;
    const userPrompt = preceding[actualUserIdx].content;
    const baseWithoutRetryPair = preceding.slice(0, actualUserIdx);
    void sendMessage(userPrompt, baseWithoutRetryPair);
  };

  const handleExternalPrompt = (prompt?: string) => {
    if (!prompt) {
      setActiveSection('assistant');
      return;
    }
    void sendMessage(prompt);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#F7F8FA] text-slate-900">
      <Header
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onNewChat={handleNewChat}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 sm:px-6 sm:py-6">
        {activeSection === 'assistant' && (
          <div className="grid items-start gap-5 lg:grid-cols-12">
            {/* Desktop Side Reference Panel */}
            <div className="hidden lg:col-span-4 lg:block xl:col-span-3">
              <TopicSidebar
                onSendPrompt={(prompt) => void sendMessage(prompt)}
                onNavigate={setActiveSection}
                isLoading={isLoading}
              />
            </div>

            {/* Primary Chat Workspace */}
            <section
              aria-label="SLCV Senior High School chat workspace"
              className="flex h-[calc(100dvh-8.75rem)] min-h-[500px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs md:h-[calc(100dvh-6.75rem)] lg:col-span-8 xl:col-span-9"
            >
              {/* Workspace Sub-bar */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/60 px-4 py-2.5 sm:px-6">
                <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600">
                  <span className="truncate font-semibold text-[#0F2744]">
                    {SLCV_CAMPUS_INFO.institution}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="hidden truncate sm:inline">{SLCV_CAMPUS_INFO.department}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMobileTopicsOpen((prev) => !prev)}
                  aria-expanded={isMobileTopicsOpen}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F2744] lg:hidden"
                >
                  <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Topics</span>
                  {isMobileTopicsOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Mobile Topics View vs Message Thread */}
              {isMobileTopicsOpen ? (
                <div className="flex-1 overflow-y-auto bg-slate-50 p-3 lg:hidden">
                  <TopicSidebar
                    onSendPrompt={(prompt) => void sendMessage(prompt)}
                    onNavigate={(section) => {
                      setIsMobileTopicsOpen(false);
                      setActiveSection(section);
                    }}
                    isLoading={isLoading}
                  />
                </div>
              ) : (
                <div
                  role="log"
                  aria-live="polite"
                  aria-label="Conversation history"
                  className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
                >
                {messages.length === 0 ? (
                  <div className="mx-auto flex max-w-2xl flex-col gap-5 py-2">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      <div className="relative h-32 w-full overflow-hidden bg-[#0F2744] sm:h-36">
                        <img
                          src={REAL_CAMPUS_PHOTO_URL}
                          alt="St. Louis College of Valenzuela Senior High School campus in Maysan"
                          className="h-full w-full object-cover object-center opacity-90"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0F2744]/90 via-[#0F2744]/50 to-[#0F2744]/20 backdrop-blur-[0.5px]"
                        />
                        <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <SlcvCrest className="h-8 w-8 shrink-0" />
                            <div>
                              <p className="text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                                {SLCV_CAMPUS_INFO.gradesCovered} · Valenzuela City
                              </p>
                              <h1 className="font-display text-lg font-bold text-white sm:text-xl">
                                Senior High School Guide
                              </h1>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white px-4 py-3.5 text-sm leading-relaxed text-slate-600">
                        Ask questions about SLCV Senior High School academic tracks (STEM, ABM,
                        HUMSS, GAS), Technical-Vocational pathways, admission documents, or DepEd
                        SHS vouchers.
                      </div>
                    </div>

                    <div>
                      <p className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        Suggested Questions
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {WELCOME_SUGGESTIONS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            disabled={isLoading}
                            onClick={() => void sendMessage(item.prompt)}
                            className="group flex min-h-[76px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-[#0F2744]/50 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold tracking-wider text-[#B45309] uppercase">
                                {item.category}
                              </span>
                              <ArrowUpRight
                                className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F2744]"
                                aria-hidden="true"
                              />
                            </div>
                            <span className="mt-1.5 text-sm font-medium leading-snug text-slate-800 group-hover:text-[#0F2744]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto flex max-w-3xl flex-col gap-5">
                    {messages.map((msg, idx) => (
                      <ChatMessage
                        key={msg.id}
                        message={msg}
                        onRetry={msg.isError ? () => handleRetryFromIndex(idx) : undefined}
                      />
                    ))}
                    <div ref={threadEndRef} />
                  </div>
                )}
              </div>
              )}

              {/* Anchored Input Composer */}
              <ChatInput
                value={inputValue}
                onChange={(next) => {
                  setInputValue(next);
                  if (validationError) setValidationError(null);
                }}
                onSubmit={() => void sendMessage(inputValue)}
                isLoading={isLoading}
                validationError={validationError}
              />
            </section>
          </div>
        )}

        {activeSection === 'strands' && (
          <StrandsDirectoryView onAskAboutStrand={(q) => handleExternalPrompt(q)} />
        )}

        {activeSection === 'admissions' && (
          <AdmissionsGuideView onAskAdmissions={(q) => handleExternalPrompt(q)} />
        )}

        {activeSection === 'campus' && (
          <CampusInfoView onOpenAssistant={(q) => handleExternalPrompt(q)} />
        )}
      </main>
    </div>
  );
}
