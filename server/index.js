import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyzeCodeHeuristically } from './analyzer.js';
import { buildPatternConfig } from './patternConfig.js';
import { generateHeuristicRoast } from './roasts.js';
import { isLlmConfigured, requestLlmReview } from './llm.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 8080;

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ugly-sweater-code-reviewer',
    llm_configured: isLlmConfigured(),
    llm_model: isLlmConfigured() ? process.env.LLM_MODEL || 'gpt-4o-mini' : null,
  });
});

app.post('/api/review', async (req, res) => {
  try {
    const {
      code,
      language = 'auto',
      reroll = false,
      previousRoast = '',
      rerollCount = 0,
    } = req.body || {};

    if (typeof code !== 'string' || code.trim().length < 5) {
      return res.status(400).json({
        error: 'Please paste at least a few characters of code so Santa has something to knit.',
      });
    }

    if (code.length > 50000) {
      return res.status(413).json({
        error: 'That file is too massive for the North Pole loom (50KB max). Trim it down to the worst offender.',
      });
    }

    const heuristic = analyzeCodeHeuristically(code, language);

    // Attempt OpenAI-compatible LLM review first; fall back automatically if unconfigured/failed
    const llmResult = await requestLlmReview({
      code,
      heuristic,
      reroll: Boolean(reroll),
      previousRoast: typeof previousRoast === 'string' ? previousRoast : '',
    });

    if (llmResult) {
      const pattern_config = buildPatternConfig(
        llmResult.metrics,
        llmResult.ugliness_score,
        heuristic.code_hash
      );

      return res.json({
        ugliness_score: llmResult.ugliness_score,
        sweater_title: llmResult.sweater_title,
        roast: llmResult.roast,
        metrics: llmResult.metrics,
        pattern_config,
        meta: {
          source: 'llm',
          model: llmResult.model,
          language: heuristic.language,
          extra_smells: heuristic.extra_smells,
        },
      });
    }

    const fallbackRoast = generateHeuristicRoast({
      metrics: heuristic.metrics,
      uglinessScore: heuristic.ugliness_score,
      codeHash: heuristic.code_hash,
      reroll: Boolean(reroll),
      previousRoast: typeof previousRoast === 'string' ? previousRoast : '',
      rerollCount: Number(rerollCount) || 0,
    });

    const pattern_config = buildPatternConfig(
      heuristic.metrics,
      heuristic.ugliness_score,
      heuristic.code_hash
    );

    return res.json({
      ugliness_score: heuristic.ugliness_score,
      sweater_title: fallbackRoast.sweater_title,
      roast: fallbackRoast.roast,
      metrics: heuristic.metrics,
      pattern_config,
      meta: {
        source: 'heuristic',
        model: null,
        language: heuristic.language,
        extra_smells: heuristic.extra_smells,
      },
    });
  } catch (err) {
    console.error('[API] Unexpected review error:', err);
    return res.status(500).json({
      error: 'The knitting needles jammed unexpectedly. Please try again.',
    });
  }
});

// Serve built Vite frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `[Workshop] Ugly Sweater Code Reviewer listening on http://0.0.0.0:${PORT} (LLM: ${
      isLlmConfigured() ? process.env.LLM_MODEL || 'configured' : 'heuristic fallback'
    })`
  );
});
