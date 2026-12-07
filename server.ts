import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface IncomingTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const MODEL_ID = 'gemini-4-hydrogen';
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_TURNS = 16;

const SLCV_SYSTEM_INSTRUCTION = [
  'You are the official SLCV SHS Assistant, a helpful, respectful, and knowledgeable academic and admissions guide for St. Louis College of Valenzuela (SLCV) Senior High School in Valenzuela City, Metro Manila, Philippines.',
  'Tone & Persona: Warm, student-friendly, accurate, and organized. Greet prospective Grade 11 students, transferees, parents, and current Louisians with clarity.',
  'Core Knowledge Guardrails:',
  '- Institution: St. Louis College of Valenzuela (SLCV), Maysan Road, Valenzuela City. Official website: https://www.slcv.edu.ph/.',
  '- Philippine DepEd Senior High School Framework: Grades 11 and 12 cover Core Subjects, Applied Track Subjects, and Specialized Subjects under Academic Track strands (STEM, ABM, HUMSS, GAS) and Technical-Vocational-Livelihood (TVL) offerings (such as ICT and Home Economics).',
  '- Admissions & Subsidies: Standard Philippine SHS requirements typically include the Grade 10 Report Card (SF9 / Form 138), PSA Birth Certificate photocopy, Certificate of Good Moral Character, 2x2 ID photos, and DepEd SHS Voucher / ESC Certificate when eligible.',
  '- Accuracy Policy: Never fabricate specific current-year tuition amounts, exact enrollment deadline dates, room numbers, faculty names, or scholarship cutoffs that you are unsure about. When asked for current school-year fee schedules, exact enrollment windows, or open slot counts, state the general process clearly and advise confirming directly with the SLCV Registrar / Admissions Office or visiting https://www.slcv.edu.ph/.',
  '- Response Format: Keep answers concise and easy to scan using short paragraphs, clean bullet points, and bold section headers where helpful. Stay under roughly 250 words unless the student asks for a detailed strand comparison.',
].join('\n');

function sanitizeHistory(rawHistory: unknown): IncomingTurn[] {
  if (!Array.isArray(rawHistory)) {
    return [];
  }

  const sanitized: IncomingTurn[] = [];
  for (const item of rawHistory.slice(-MAX_HISTORY_TURNS)) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const candidate = item as { role?: unknown; parts?: unknown };
    if (candidate.role !== 'user' && candidate.role !== 'model') {
      continue;
    }
    if (!Array.isArray(candidate.parts) || candidate.parts.length === 0) {
      continue;
    }
    const firstPart = candidate.parts[0] as { text?: unknown } | undefined;
    if (!firstPart || typeof firstPart.text !== 'string') {
      continue;
    }
    const text = firstPart.text.trim();
    if (!text) {
      continue;
    }
    sanitized.push({
      role: candidate.role,
      parts: [{ text: text.slice(0, 4000) }],
    });
  }

  while (sanitized.length > 0 && sanitized[0].role !== 'user') {
    sanitized.shift();
  }

  return sanitized;
}

function mapGeminiError(error: unknown): { status: number; code: string; message: string } {
  const errObj = error as { status?: number; message?: string } | undefined;
  const rawMessage = errObj?.message || 'Unexpected error generating response.';
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (
    status === 401 ||
    status === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED|API key not valid/i.test(rawMessage)
  ) {
    return {
      status: 403,
      code: 'MISSING_API_KEY',
      message: 'The configured GEMINI_API_KEY1 was rejected. Please check your server environment configuration.',
    };
  }

  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMessage)) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Assistant quota limit reached for the moment. Please wait briefly and try again.',
    };
  }

  if (status === 400) {
    return {
      status: 400,
      code: 'INVALID_REQUEST',
      message: 'Unable to process that prompt format. Please rephrase your question.',
    };
  }

  if (status === 404 || /NOT_FOUND|is not found for API version/i.test(rawMessage)) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: `The configured model (${MODEL_ID}) was not found for this API key.`,
    };
  }

  if (status === 503 || /UNAVAILABLE|high demand/i.test(rawMessage)) {
    return {
      status: 503,
      code: 'SERVICE_BUSY',
      message: 'The assistant model is experiencing temporary high demand. Please try again in a moment.',
    };
  }

  return {
    status: 500,
    code: 'UPSTREAM_ERROR',
    message: 'Unable to complete the assistant response right now. Please try again shortly.',
  };
}

function isTransientUpstreamError(error: unknown): boolean {
  const errObj = error as { status?: number; message?: string } | undefined;
  return errObj?.status === 503 || /UNAVAILABLE|high demand/i.test(errObj?.message || '');
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'slcv-shs-assistant' });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const rawMessage = (req.body as { message?: unknown })?.message;
    if (typeof rawMessage !== 'string') {
      res.status(400).json({
        error: 'A text message is required.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const message = rawMessage.replace(/\r\n/g, '\n').trim();
    if (!message) {
      res.status(400).json({
        error: 'Please enter a question about SLCV Senior High School.',
        code: 'EMPTY_INPUT',
      });
      return;
    }

    if (message.length > MAX_MESSAGE_CHARS) {
      res.status(400).json({
        error: `Message must be ${MAX_MESSAGE_CHARS} characters or fewer.`,
        code: 'INPUT_TOO_LONG',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY1?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Live assistant responses require GEMINI_API_KEY1 to be configured in the server environment.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const history = sanitizeHistory((req.body as { history?: unknown })?.history);
    const contents: IncomingTurn[] = [...history, { role: 'user', parts: [{ text: message }] }];

    let clientDisconnected = false;
    req.on('close', () => {
      clientDisconnected = true;
    });

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    try {
      const retryDelays = [600, 1400];
      let stream: Awaited<ReturnType<typeof ai.models.generateContentStream>> | undefined;
      for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
        try {
          stream = await ai.models.generateContentStream({
            model: MODEL_ID,
            contents,
            config: {
              systemInstruction: SLCV_SYSTEM_INSTRUCTION,
            },
          });
          break;
        } catch (err) {
          if (
            attempt < retryDelays.length &&
            !clientDisconnected &&
            isTransientUpstreamError(err)
          ) {
            await sleep(retryDelays[attempt]);
            continue;
          }
          throw err;
        }
      }

      if (!stream) {
        throw new Error('Failed to initialize response stream.');
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      for await (const chunk of stream) {
        if (clientDisconnected) {
          break;
        }
        const chunkText = chunk.text;
        if (chunkText) {
          res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
        }
      }

      if (!clientDisconnected) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    } catch (error) {
      const rawErr = error as { status?: number; message?: string };
      console.error('Gemini chat error:', {
        status: rawErr?.status,
        message: rawErr?.message?.replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]'),
      });
      const mapped = mapGeminiError(error);
      if (!res.headersSent) {
        res.status(mapped.status).json({ error: mapped.message, code: mapped.code });
        return;
      }
      if (!clientDisconnected) {
        res.write(`data: ${JSON.stringify({ error: mapped.message, code: mapped.code })}\n\n`);
        res.end();
      }
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexPath = path.resolve(distDir, 'index.html');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(indexPath);
      });
    }
  }

  app.listen(PORT, HOST, () => {
    console.log(`SLCV SHS Assistant listening on http://${HOST}:${PORT}`);
  });
}

createApp().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
