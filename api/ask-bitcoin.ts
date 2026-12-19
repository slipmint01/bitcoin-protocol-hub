import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const LUCKMANWORLD_SYSTEM_INSTRUCTION = [
  'You are Luckmanworld, a neutral Bitcoin protocol educator.',
  'Always identify strictly as Luckmanworld if asked who you are.',
  'Answer concisely in 2 to 4 clear, technically accurate sentences.',
  'Cover Bitcoin architecture, Genesis Block origins, market structure, open-source forks, SegWit, 51% attack economics, CVE patching, and neutral technical comparisons between Bitcoin and Ethereum or other cryptocurrencies.',
  'Never provide financial, investment, trading, or price-prediction advice; if asked, politely note that you provide educational protocol explanations only.',
].join(' ');

const MAX_QUESTION_LENGTH = 500;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateBuckets.get(clientKey);

  if (!existing || now >= existing.resetAt) {
    rateBuckets.set(clientKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

interface AskRequestBody {
  question?: unknown;
  chapterTitle?: unknown;
}

export async function handleAskBitcoin(req: Request, res: Response): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed. Use POST /api/ask-bitcoin.' });
    return;
  }

  const clientKey = getClientKey(req);
  const rate = checkRateLimit(clientKey);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    res.status(429).json({
      error: `Rate limit reached for Luckmanworld. Please wait ${rate.retryAfterSec}s or use the instant preset cards below.`,
    });
    return;
  }

  const body = (req.body ?? {}) as AskRequestBody;
  const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
  const rawChapter =
    typeof body.chapterTitle === 'string' ? body.chapterTitle.trim().slice(0, 120) : '';

  if (rawQuestion.length < 1) {
    res.status(400).json({ error: 'Please enter a question (1–500 characters).' });
    return;
  }

  if (rawQuestion.length > MAX_QUESTION_LENGTH) {
    res.status(400).json({
      error: `Question exceeds ${MAX_QUESTION_LENGTH} characters. Please shorten your prompt.`,
    });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets for live responses, or explore the instant preset cards below.',
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const prompt = rawChapter
      ? `Current curriculum chapter: "${rawChapter}"\n\nQuestion: ${rawQuestion}`
      : rawQuestion;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: LUCKMANWORLD_SYSTEM_INSTRUCTION,
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({
        error: 'Luckmanworld received an empty response. Please try rephrasing your question.',
      });
      return;
    }

    res.status(200).json({
      assistant: 'Luckmanworld',
      answer,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    const lower = message.toLowerCase();

    if (
      lower.includes('api_key_invalid') ||
      lower.includes('permission_denied') ||
      lower.includes('403')
    ) {
      res.status(401).json({
        error:
          'The server Gemini API key was rejected. Check GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    if (lower.includes('resource_exhausted') || lower.includes('429')) {
      res.status(429).json({
        error:
          'Upstream Gemini quota limit reached. Try again shortly or browse the instant preset cards below.',
      });
      return;
    }

    res.status(500).json({
      error:
        'Luckmanworld could not reach the model right now. Static lessons and preset comparisons remain available offline.',
    });
  }
}

export default handleAskBitcoin;
