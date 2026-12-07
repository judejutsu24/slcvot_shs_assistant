export type ChatRole = 'user' | 'assistant';

export interface ChatMessageItem {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  isError?: boolean;
}

export interface GeminiHistoryTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export type InlineSegment =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string };

export type ParsedBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'unordered-list'; items: string[] }
  | { type: 'ordered-list'; items: string[] };

export const MAX_USER_PROMPT_LENGTH = 2000;
export const MAX_HISTORY_TURNS = 16;

export function validateUserPrompt(rawInput: string): {
  valid: boolean;
  sanitized: string;
  error?: string;
} {
  const sanitized = rawInput.replace(/\r\n/g, '\n').trim();
  if (!sanitized) {
    return {
      valid: false,
      sanitized: '',
      error: 'Please enter a question about SLCV Senior High School.',
    };
  }
  if (sanitized.length > MAX_USER_PROMPT_LENGTH) {
    return {
      valid: false,
      sanitized: sanitized.slice(0, MAX_USER_PROMPT_LENGTH),
      error: `Message must be ${MAX_USER_PROMPT_LENGTH} characters or fewer.`,
    };
  }
  return { valid: true, sanitized };
}

export function buildGeminiHistory(
  messages: ReadonlyArray<ChatMessageItem>,
  maxTurns: number = MAX_HISTORY_TURNS,
): GeminiHistoryTurn[] {
  const filtered = messages.filter(
    (msg) => !msg.isError && !msg.isStreaming && msg.content.trim().length > 0,
  );
  const recent = filtered.slice(-Math.max(1, maxTurns));

  const turns: GeminiHistoryTurn[] = [];
  for (const msg of recent) {
    const role: 'user' | 'model' = msg.role === 'user' ? 'user' : 'model';
    const text = msg.content.trim();
    const prev = turns[turns.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${text}`;
    } else {
      turns.push({ role, parts: [{ text }] });
    }
  }

  // Gemini expects conversation turns to begin with a user turn when providing history.
  while (turns.length > 0 && turns[0].role !== 'user') {
    turns.shift();
  }

  return turns;
}

export function formatMessageTime(timestamp: number, locale: string = 'en-US'): string {
  if (!Number.isFinite(timestamp)) {
    return '';
  }
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function parseInlineFormatting(text: string): InlineSegment[] {
  if (!text) {
    return [];
  }

  const segments: InlineSegment[] = [];
  const tokenRegex = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      segments.push({ type: 'bold', value: token.slice(2, -2) });
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      segments.push({ type: 'code', value: token.slice(1, -1) });
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      segments.push({ type: 'italic', value: token.slice(1, -1) });
    } else {
      segments.push({ type: 'text', value: token });
    }

    lastIndex = match.index + token.length;
    match = tokenRegex.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments;
}

export function parseMarkdownBlocks(markdown: string): ParsedBlock[] {
  const normalized = markdown.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const lines = normalized.split('\n');
  const blocks: ParsedBlock[] = [];
  let paragraphLines: string[] = [];
  let unorderedItems: string[] = [];
  let orderedItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraphLines.join(' ') });
      paragraphLines = [];
    }
  };

  const flushUnordered = () => {
    if (unorderedItems.length > 0) {
      blocks.push({ type: 'unordered-list', items: unorderedItems });
      unorderedItems = [];
    }
  };

  const flushOrdered = () => {
    if (orderedItems.length > 0) {
      blocks.push({ type: 'ordered-list', items: orderedItems });
      orderedItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushUnordered();
      flushOrdered();
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushUnordered();
      flushOrdered();
      const level = headingMatch[1].length <= 2 ? 2 : 3;
      blocks.push({ type: 'heading', level, text: headingMatch[2].trim() });
      continue;
    }

    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      flushOrdered();
      unorderedItems.push(bulletMatch[1].trim());
      continue;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      flushUnordered();
      orderedItems.push(orderedMatch[1].trim());
      continue;
    }

    flushUnordered();
    flushOrdered();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushUnordered();
  flushOrdered();

  return blocks;
}

export function classifyChatError(
  status: number,
  code?: string,
  serverMessage?: string,
): string {
  if (code === 'MISSING_API_KEY' || status === 401 || status === 403) {
    return 'Live assistant responses require GEMINI_API_KEY1 to be configured on the server. You can still browse the SHS Strands, Admissions, and Campus Info sections.';
  }
  if (status === 429 || code === 'RATE_LIMITED') {
    return 'The assistant is receiving many requests right now. Please wait a moment and try again.';
  }
  if (status === 400) {
    return serverMessage || 'Please refine your question and try sending it again.';
  }
  if (status >= 500) {
    return serverMessage || 'The SLCV assistant service encountered a temporary issue. Please try again shortly.';
  }
  return serverMessage || 'Unable to reach the SLCV assistant right now. Please check your connection and retry.';
}
