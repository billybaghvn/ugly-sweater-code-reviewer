/**
 * OpenAI-compatible LLM integration driven by:
 *   LLM_BASE_URL  (e.g. http://localhost:20128/v1, Google AI Studio, OpenRouter)
 *   LLM_API_KEY
 *   LLM_MODEL
 *   LLM_TIMEOUT_MS
 *
 * Gracefully returns null on missing key, network failure, timeout, or invalid payload
 * so the caller transparently falls back to the heuristic engine.
 */

function extractJsonObject(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;

  // Strip optional markdown code fences
  const stripped = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(stripped);
  } catch {
    const firstBrace = stripped.indexOf('{');
    const lastBrace = stripped.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(stripped.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function stripEmojis(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s{2,}/g, ' ').trim();
}

export function isLlmConfigured() {
  return Boolean(process.env.LLM_API_KEY && process.env.LLM_API_KEY.trim().length > 0);
}

export async function requestLlmReview({
  code,
  heuristic,
  reroll = false,
  previousRoast = '',
}) {
  if (!isLlmConfigured()) {
    return null;
  }

  const baseUrl = (process.env.LLM_BASE_URL || 'http://localhost:20128/v1').replace(/\/+$/, '');
  const apiKey = process.env.LLM_API_KEY.trim();
  const model = (process.env.LLM_MODEL || 'gpt-4o-mini').trim();
  const timeoutMs = Number(process.env.LLM_TIMEOUT_MS) || 12000;

  const systemPrompt = [
    'You are an exhausted, sarcastic Santa Claus working overtime at the North Pole Code Quality Workshop for Fly.io Hack-mas 2026.',
    'You review messy user code and knit it into an Ugly Christmas Sweater.',
    'Respond ONLY with a valid JSON object matching this exact schema:',
    '{',
    '  "ugliness_score": integer 0-100,',
    '  "sweater_title": string (3-6 words, creative holiday sweater name, e.g. "The Nested Nightmare Knit"),',
    '  "roast": string (3-4 short, witty, sarcastic sentences in the voice of an exhausted Santa Claus referencing actual details from the code. NO emojis.),',
    '  "metrics": {',
    '    "nesting_depth": integer,',
    '    "long_functions": integer,',
    '    "missing_comments": integer,',
    '    "magic_numbers": integer',
    '  }',
    '}',
    'Rules: English only. Zero emojis. Keep the roast punchy, funny, and safe-for-work.',
  ].join('\n');

  const truncatedCode = code.slice(0, 6000);
  const userPrompt = [
    `Analyze this ${heuristic.language} snippet and return the JSON verdict.`,
    `Static pre-scan hint (you may refine if appropriate): ugliness_score~${heuristic.ugliness_score}, metrics=${JSON.stringify(heuristic.metrics)}, smells=${JSON.stringify(heuristic.extra_smells)}.`,
    reroll && previousRoast
      ? `IMPORTANT: The user clicked "Re-roll Roast". Write a completely fresh sweater_title and a brand-new roast that does NOT reuse jokes from: "${previousRoast.slice(0, 260)}"`
      : '',
    'CODE:',
    '```',
    truncatedCode,
    '```',
  ]
    .filter(Boolean)
    .join('\n\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: reroll ? 1.0 : 0.75,
        max_tokens: 450,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.warn(`[LLM] HTTP ${response.status} from ${baseUrl}; falling back to heuristic.`);
      return null;
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    const parsed = extractJsonObject(content);

    if (!parsed || typeof parsed.roast !== 'string' || typeof parsed.sweater_title !== 'string') {
      console.warn('[LLM] Unparseable JSON payload; falling back to heuristic.');
      return null;
    }

    const clampInt = (val, fallback, min, max) => {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(min, Math.min(max, Math.round(n)));
    };

    const ugliness_score = clampInt(parsed.ugliness_score, heuristic.ugliness_score, 0, 100);
    const metrics = {
      nesting_depth: clampInt(parsed.metrics?.nesting_depth, heuristic.metrics.nesting_depth, 0, 25),
      long_functions: clampInt(parsed.metrics?.long_functions, heuristic.metrics.long_functions, 0, 25),
      missing_comments: clampInt(parsed.metrics?.missing_comments, heuristic.metrics.missing_comments, 0, 50),
      magic_numbers: clampInt(parsed.metrics?.magic_numbers, heuristic.metrics.magic_numbers, 0, 60),
    };

    return {
      ugliness_score,
      sweater_title: stripEmojis(parsed.sweater_title).slice(0, 72) || 'The Mystery Yarn Pullover',
      roast: stripEmojis(parsed.roast).slice(0, 650),
      metrics,
      model,
    };
  } catch (err) {
    const reason = err?.name === 'AbortError' ? `timed out after ${timeoutMs}ms` : err?.message || 'request failed';
    console.warn(`[LLM] ${reason}; falling back to heuristic analyzer.`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
