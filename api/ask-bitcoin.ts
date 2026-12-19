import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

export type LuckmanworldTask =
  | 'general_qa'
  | 'explain_chapter'
  | 'compare_chains'
  | 'quiz_coach';

const ALLOWED_TASKS = new Set<LuckmanworldTask>([
  'general_qa',
  'explain_chapter',
  'compare_chains',
  'quiz_coach',
]);

const BASE_SYSTEM_INSTRUCTION = [
  'You are Luckmanworld, a neutral Bitcoin protocol educator.',
  'Always identify strictly as Luckmanworld if asked who you are.',
  'Never provide financial, investment, trading, or price-prediction advice; if asked, politely state that you provide educational protocol explanations only.',
].join(' ');

const TASK_INSTRUCTIONS: Record<LuckmanworldTask, string> = {
  general_qa:
    'Answer concisely in 2 to 4 clear, technically accurate sentences grounded in the provided chapter or Protocol Lab context when relevant.',
  explain_chapter:
    'Explain the provided Bitcoin chapter or Protocol Lab parameters simply in plain English in 3 to 4 crisp sentences using one clear mental model and zero hype.',
  compare_chains:
    'Provide a balanced, neutral technical comparison between Bitcoin and Ethereum (or other named cryptocurrencies) in 3 to 5 concise sentences covering architecture tradeoffs such as UTXO vs. account/EVM state, 21M cap vs. dynamic issuance, PoW + full nodes vs. PoS validators, and upgrade culture.',
  quiz_coach:
    'Generate exactly ONE short multiple-choice practice question (with options A–D) tailored to the active chapter or lab context, followed on the next line by a brief answer key and 1-sentence technical explanation.',
};

const DEFAULT_TASK_PROMPTS: Record<LuckmanworldTask, string> = {
  general_qa: '',
  explain_chapter: 'Explain this chapter or active Protocol Lab simply.',
  compare_chains: 'Compare Bitcoin vs. Ethereum on architecture, monetary policy, consensus, and upgrade culture.',
  quiz_coach: 'Generate a 1-question multiple-choice practice check based on the current context.',
};

const MAX_QUESTION_LENGTH = 500;
const MAX_CONTEXT_LENGTH = 1200;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;

interface RateBucket {
  count: number;
  resetAt: number;
}

// Best-effort, ephemeral in-memory rate limiter (resets on serverless cold starts
// and is not shared across concurrent instances).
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

function sanitizeContext(raw: unknown, fallbackChapter: unknown): string {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim().slice(0, MAX_CONTEXT_LENGTH);
  }
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    try {
      return JSON.stringify(raw).slice(0, MAX_CONTEXT_LENGTH);
    } catch {
      return '';
    }
  }
  if (typeof fallbackChapter === 'string' && fallbackChapter.trim().length > 0) {
    return `Active chapter: ${fallbackChapter.trim().slice(0, 120)}`;
  }
  return '';
}

interface AskRequestBody {
  question?: unknown;
  task?: unknown;
  context?: unknown;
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
  const rawTask = typeof body.task === 'string' ? body.task.trim() : 'general_qa';

  if (!ALLOWED_TASKS.has(rawTask as LuckmanworldTask)) {
    res.status(400).json({
      error:
        'Invalid task mode. Allowed values: general_qa, explain_chapter, compare_chains, quiz_coach.',
    });
    return;
  }

  const task = rawTask as LuckmanworldTask;
  const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';

  if (rawQuestion.length > MAX_QUESTION_LENGTH) {
    res.status(400).json({
      error: `Question exceeds ${MAX_QUESTION_LENGTH} characters. Please shorten your prompt.`,
    });
    return;
  }

  const effectiveQuestion = rawQuestion || DEFAULT_TASK_PROMPTS[task];
  if (effectiveQuestion.length < 1) {
    res.status(400).json({ error: 'Please enter a question (1–500 characters).' });
    return;
  }

  const contextText = sanitizeContext(body.context, body.chapterTitle);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets for live responses, or use the offline preset cards below.',
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const promptParts: string[] = [`Task mode: ${task}`];
    if (contextText) {
      promptParts.push(`Context:\n${contextText}`);
    }
    promptParts.push(`User request: ${effectiveQuestion}`);

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptParts.join('\n\n'),
      system_instruction: `${BASE_SYSTEM_INSTRUCTION} ${TASK_INSTRUCTIONS[task]}`,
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
      task,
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
