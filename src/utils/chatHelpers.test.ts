import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_USER_PROMPT_LENGTH,
  buildGeminiHistory,
  classifyChatError,
  formatMessageTime,
  parseInlineFormatting,
  parseMarkdownBlocks,
  validateUserPrompt,
  type ChatMessageItem,
} from './chatHelpers.ts';

test('validateUserPrompt trims whitespace and rejects empty or oversized inputs', () => {
  assert.deepEqual(validateUserPrompt('   \n  '), {
    valid: false,
    sanitized: '',
    error: 'Please enter a question about SLCV Senior High School.',
  });

  const ok = validateUserPrompt('  What strands are offered?\r\n ');
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized, 'What strands are offered?');

  const tooLong = validateUserPrompt('a'.repeat(MAX_USER_PROMPT_LENGTH + 15));
  assert.equal(tooLong.valid, false);
  assert.equal(tooLong.sanitized.length, MAX_USER_PROMPT_LENGTH);
});

test('buildGeminiHistory filters errors/streaming placeholders and merges consecutive same-role turns', () => {
  const sample: ChatMessageItem[] = [
    { id: '0', role: 'assistant', content: 'Welcome greeting', timestamp: 1000 },
    { id: '1', role: 'user', content: 'Hello', timestamp: 2000 },
    { id: '2', role: 'assistant', content: 'Error happened', timestamp: 3000, isError: true },
    { id: '3', role: 'user', content: 'Tell me about STEM', timestamp: 4000 },
    { id: '4', role: 'assistant', content: 'STEM focuses on math and science.', timestamp: 5000 },
    { id: '5', role: 'assistant', content: '', timestamp: 6000, isStreaming: true },
  ];

  const history = buildGeminiHistory(sample);
  assert.equal(history.length, 2);
  assert.equal(history[0].role, 'user');
  assert.equal(history[0].parts[0].text, 'Hello\n\nTell me about STEM');
  assert.equal(history[1].role, 'model');
  assert.equal(history[1].parts[0].text, 'STEM focuses on math and science.');
});

test('parseMarkdownBlocks structures headings, bullet lists, numbered lists, and paragraphs safely', () => {
  const input = [
    '### Academic Strands',
    '',
    'SLCV offers core Senior High tracks:',
    '- **STEM** for engineering and health sciences',
    '- *ABM* for business and accounting',
    '',
    '1. Prepare SF9 report card',
    '2. Submit PSA birth certificate',
  ].join('\n');

  const blocks = parseMarkdownBlocks(input);
  assert.deepEqual(blocks, [
    { type: 'heading', level: 3, text: 'Academic Strands' },
    { type: 'paragraph', text: 'SLCV offers core Senior High tracks:' },
    {
      type: 'unordered-list',
      items: [
        '**STEM** for engineering and health sciences',
        '*ABM* for business and accounting',
      ],
    },
    {
      type: 'ordered-list',
      items: ['Prepare SF9 report card', 'Submit PSA birth certificate'],
    },
  ]);
});

test('parseInlineFormatting splits bold, italic, and code spans without dropping plain text', () => {
  const segments = parseInlineFormatting(
    'Visit **slcv.edu.ph** or bring your `SF9` and *Birth Certificate*.',
  );
  assert.deepEqual(segments, [
    { type: 'text', value: 'Visit ' },
    { type: 'bold', value: 'slcv.edu.ph' },
    { type: 'text', value: ' or bring your ' },
    { type: 'code', value: 'SF9' },
    { type: 'text', value: ' and ' },
    { type: 'italic', value: 'Birth Certificate' },
    { type: 'text', value: '.' },
  ]);
});

test('classifyChatError maps missing API key, rate limits, and server faults cleanly', () => {
  assert.match(classifyChatError(503, 'MISSING_API_KEY'), /GEMINI_API_KEY1/);
  assert.match(classifyChatError(429, 'RATE_LIMITED'), /many requests/);
  assert.equal(classifyChatError(400, undefined, 'Prompt too long'), 'Prompt too long');
  assert.notEqual(formatMessageTime(1710000000000, 'en-US'), '');
});
