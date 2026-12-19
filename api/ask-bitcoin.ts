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

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-helium';
const REQUEST_TIMEOUT_MS = 15_000;
const DAILY_LIMIT_PER_VISITOR = 10;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_BUCKET_MAP_SIZE = 5_000;

const BASE_SYSTEM_INSTRUCTION = [
  'You are Luckmanworld, a crisp, neutral Bitcoin protocol educator.',
  'Always identify strictly as Luckmanworld if asked who you are.',
  'Never provide financial, investment, trading, or price-prediction advice; if asked, state that you provide educational protocol explanations only.',
  'Format answers to be punchy and scannable: lead with a 1-sentence direct answer, then provide 2 to 4 crisp bullet takeaways (`- **Lead-in:** explanation`) using backticks for protocol identifiers like `BIP 141`, `nBits`, or `SHA-256d`.',
].join(' ');

const TASK_INSTRUCTIONS: Record<LuckmanworldTask, string> = {
  general_qa:
    'Ground your 1-sentence direct answer and 2 to 4 bullet takeaways in the provided chapter or Protocol Lab context when relevant.',
  explain_chapter:
    'Give a 1-sentence plain-English summary of the active chapter or Protocol Lab parameters using one clear mental model, followed by 2 to 4 concise bullet takeaways and zero hype.',
  compare_chains:
    'Lead with 1 sentence summarizing the core architectural contrast between Bitcoin and Ethereum (or named chains), then give 3 to 4 crisp bullets covering UTXO vs. account/EVM state, 21M cap vs. dynamic issuance, PoW + full nodes vs. PoS validators, and upgrade culture.',
  quiz_coach:
    'Generate exactly ONE short multiple-choice practice question (with options A–D) tailored to the active chapter or lab context, followed by a brief **Answer:** line and 1-sentence technical explanation.',
};

const DEFAULT_TASK_PROMPTS: Record<LuckmanworldTask, string> = {
  general_qa: '',
  explain_chapter: 'Explain this chapter or active Protocol Lab simply.',
  compare_chains:
    'Compare Bitcoin vs. Ethereum on architecture, monetary policy, consensus, and upgrade culture.',
  quiz_coach:
    'Generate a 1-question multiple-choice practice check based on the current context.',
};

const MAX_QUESTION_LENGTH = 500;
const MAX_CONTEXT_LENGTH = 1200;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;

interface RateBucket {
  count: number;
  resetAt: number;
}

// Best-effort, ephemeral in-memory burst & daily quota limiters (reset on
// serverless cold starts and are not shared across concurrent instances).
const rateBuckets = new Map<string, RateBucket>();
const dailyQuotaBuckets = new Map<string, RateBucket>();

function pruneExpiredBuckets(buckets: Map<string, RateBucket>, now: number): void {
  if (buckets.size <= MAX_BUCKET_MAP_SIZE) {
    return;
  }
  for (const [key, bucket] of buckets.entries()) {
    if (now >= bucket.resetAt) {
      buckets.delete(key);
    }
  }
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    const first = forwarded[0]?.split(',')[0]?.trim();
    if (first) {
      return first;
    }
  }
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  pruneExpiredBuckets(rateBuckets, now);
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

function checkAndConsumeDailyQuota(clientKey: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
} {
  const now = Date.now();
  pruneExpiredBuckets(dailyQuotaBuckets, now);
  const existing = dailyQuotaBuckets.get(clientKey);

  if (!existing || now >= existing.resetAt) {
    dailyQuotaBuckets.set(clientKey, {
      count: 1,
      resetAt: now + DAY_MS,
    });
    return {
      allowed: true,
      remaining: Math.max(0, DAILY_LIMIT_PER_VISITOR - 1),
      retryAfterSec: 0,
    };
  }

  if (existing.count >= DAILY_LIMIT_PER_VISITOR) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, DAILY_LIMIT_PER_VISITOR - existing.count),
    retryAfterSec: 0,
  };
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

function isAuthError(err: unknown): boolean {
  const message = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    message.includes('api_key_invalid') ||
    message.includes('permission_denied') ||
    message.includes('401') ||
    message.includes('403')
  );
}

async function generateWithTimeout(
  ai: GoogleGenAI,
  model: string,
  input: string,
  systemInstruction: string,
): Promise<string> {
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort(new Error('Upstream model timeout'));
      reject(new Error('Upstream model timeout'));
    }, REQUEST_TIMEOUT_MS);
  });

  try {
    const interactionPromise = ai.interactions.create(
      {
        model,
        input,
        system_instruction: systemInstruction,
        store: false,
      },
      {
        signal: controller.signal,
        timeout_ms: REQUEST_TIMEOUT_MS,
      },
    );

    const interaction = await Promise.race([interactionPromise, timeoutPromise]);
    const answer = interaction.output_text?.trim();
    if (!answer) {
      throw new Error('Empty response from model');
    }
    return answer;
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}

async function askWithFallback(
  ai: GoogleGenAI,
  input: string,
  systemInstruction: string,
): Promise<string> {
  try {
    return await generateWithTimeout(ai, PRIMARY_MODEL, input, systemInstruction);
  } catch (primaryErr) {
    if (isAuthError(primaryErr)) {
      throw primaryErr;
    }
    return await generateWithTimeout(ai, FALLBACK_MODEL, input, systemInstruction);
  }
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

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error:
        'Live AI guide is currently unavailable on this server. Offline comparison guides remain available.',
    });
    return;
  }

  const clientKey = getClientKey(req);
  const rate = checkRateLimit(clientKey);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    res.status(429).json({
      error: `Too many requests in a short window. Please wait ${rate.retryAfterSec}s or browse the offline comparison guides.`,
    });
    return;
  }

  const daily = checkAndConsumeDailyQuota(clientKey);
  res.setHeader('X-Daily-Questions-Remaining', String(daily.remaining));
  if (!daily.allowed) {
    res.setHeader('Retry-After', String(daily.retryAfterSec));
    res.status(429).json({
      error: `Daily live question limit reached (${DAILY_LIMIT_PER_VISITOR}/day). Offline comparison guides remain available anytime.`,
      remainingDailyQuestions: 0,
    });
    return;
  }

  const contextText = sanitizeContext(body.context, body.chapterTitle);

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

    const answer = await askWithFallback(
      ai,
      promptParts.join('\n\n'),
      `${BASE_SYSTEM_INSTRUCTION} ${TASK_INSTRUCTIONS[task]}`,
    );

    res.status(200).json({
      assistant: 'Luckmanworld',
      task,
      answer,
      remainingDailyQuestions: daily.remaining,
    });
  } catch (err: unknown) {
    if (isAuthError(err)) {
      res.status(401).json({
        error:
          'Live AI authentication failed. Offline comparison guides remain available.',
      });
      return;
    }

    const message = err instanceof Error ? err.message.toLowerCase() : '';
    if (message.includes('resource_exhausted') || message.includes('429')) {
      res.status(429).json({
        error:
          'Live AI service is busy right now. Please try again shortly or browse the offline comparison guides.',
      });
      return;
    }

    res.status(502).json({
      error:
        'Luckmanworld could not reach the model in time. Static chapters and offline comparison guides remain available.',
    });
  }
}

export default handleAskBitcoin;
