import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyzeCodeHeuristically } from './analyzer.js';
import { requestLlmReview } from './llm.js';
import {
  fetchGitHubCode,
  GitHubConnectorError,
  isGitHubConnectorConfigured,
  isGitHubUrl,
} from './githubConnector.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 8080;

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

const VERDICTS_BY_TAG = {
  spaghetti: [
    'This control flow looks like a yarn ball after a kitten attack.',
    'Untangling these branches is going to take me until Easter.',
    'I pulled one thread and the entire chimney collapsed.',
  ],
  catch: [
    'Empty catch blocks are just sweeping coal under the fireplace.',
    'Swallowing errors silently won’t make them disappear—just ask the snowman.',
  ],
  any: [
    'Sprinkling `any` on TypeScript is like putting duct tape over a smoke alarm.',
    'The compiler asked for types and you handed it a blank gift tag.',
  ],
  leak: [
    'Your memory usage is melting faster than Frosty in July.',
    'That uncleaned listener is going to outlive all of us.',
  ],
  config: [
    'Hardcoding localhost in production? Bold strategy for Christmas Eve.',
    'That config string is held together with glowing USB cables and faith.',
  ],
  magic: [
    'That magic number is doing more heavy lifting than my entire sleigh team.',
    'No one knows why it works, so naturally nobody dares breathe near it.',
  ],
  bug: [
    'You wrapped a runtime crash in a bow and called it a feature.',
    'Rudolph’s nose isn’t bright enough to illuminate this stack trace.',
  ],
  console: [
    'Shipping console.log as observability is peak holiday optimism.',
    'Debug prints left behind like unwrapped candy canes.',
  ],
  legacy: [
    'This snippet smells like warm eggnog and unresolved merge conflicts.',
    'Carbon-dated to a simpler time when nobody used linters.',
  ],
  todo: [
    'That TODO comment is older than my newest reindeer.',
    'Future-you is definitely ending up on the naughty list for this.',
  ],
  chaos: [
    'I ran out of yarn trying to cover all the questionable choices here.',
    'This code gave three elves a thousand-yard stare.',
  ],
  general: [
    'Technically it compiles. Spiritually, it needs a nap.',
    'Wear this sweater with the lights dimmed.',
  ],
};

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function buildStickerSmells(code, heuristic) {
  const smells = [];
  const lower = code.toLowerCase();
  const { metrics } = heuristic;

  if (metrics.nesting_depth >= 3) {
    smells.push({
      tag: 'spaghetti',
      reason: `Spaghetti nesting: ${metrics.nesting_depth} levels deep.`,
      weight: Math.min(26, 10 + metrics.nesting_depth * 3),
    });
  }

  if (/catch\s*\([^)]*\)\s*\{\s*(\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\s*)?\}/.test(code) || /except\s*:\s*\n?\s*pass/m.test(code)) {
    smells.push({
      tag: 'catch',
      reason: 'Swallowed exception sweeping errors under the rug.',
      weight: 18,
    });
  }

  const anyCount = (code.match(/:\s*any\b|\bas\s+any\b|<any>/g) || []).length;
  if (anyCount > 0 || /@ts-(?:ignore|nocheck)/.test(code)) {
    smells.push({
      tag: 'any',
      reason: anyCount > 0 ? `${anyCount} TypeScript 'any' escape hatch${anyCount > 1 ? 'es' : ''}.` : '@ts-ignore dodging the compiler.',
      weight: Math.min(24, 10 + anyCount * 4),
    });
  }

  if (/setinterval\s*\(|addeventlistener\s*\(/.test(lower)) {
    smells.push({
      tag: 'leak',
      reason: 'Potential memory leak: uncleaned timer or event listener.',
      weight: 18,
    });
  }

  const configMatch = code.match(/localhost(?::\d+)?|127\.0\.0\.1(?::\d+)?|https?:\/\/[^\s"'`]+/i);
  if (configMatch) {
    smells.push({
      tag: 'config',
      reason: `Hardcoded URL/config "${configMatch[0].slice(0, 24)}" baked into source.`,
      weight: 15,
    });
  }

  if (metrics.magic_numbers >= 2) {
    smells.push({
      tag: 'magic',
      reason: `${metrics.magic_numbers} unexplained magic numbers doing heavy lifting.`,
      weight: Math.min(18, 8 + metrics.magic_numbers * 2),
    });
  }

  if (/\beval\s*\(/.test(lower)) {
    smells.push({
      tag: 'bug',
      reason: 'Calling eval() in broad daylight.',
      weight: 22,
    });
  }

  if (/console\.log\s*\(/.test(lower)) {
    smells.push({
      tag: 'console',
      reason: 'Debugging with console.log left in production.',
      weight: 12,
    });
  }

  if (/\bvar\s+\w+|(?<![=!])==(?!=)/.test(code)) {
    smells.push({
      tag: 'legacy',
      reason: 'Legacy var / loose equality straight out of 2012.',
      weight: 14,
    });
  }

  if (/\b(TODO|FIXME|HACK|XXX)\b/i.test(code)) {
    smells.push({
      tag: 'todo',
      reason: 'A TODO/HACK promise future-you will ignore.',
      weight: 13,
    });
  }

  if (metrics.long_functions >= 1) {
    smells.push({
      tag: 'chaos',
      reason: `${metrics.long_functions} overgrown function${metrics.long_functions > 1 ? 's' : ''} crammed with logic.`,
      weight: Math.min(20, 10 + metrics.long_functions * 4),
    });
  }

  if (metrics.missing_comments >= 3) {
    smells.push({
      tag: 'general',
      reason: 'Scarce comments explaining what this even does.',
      weight: 11,
    });
  }

  return smells;
}

function buildHeuristicVerdict(smells, uglinessScore, repoMeta) {
  if (smells.length === 0) {
    return 'Well-typed, clean, and barely any smells? I almost spilled my eggnog. Nice list!';
  }
  const primary = smells[0]?.tag || 'general';
  const line = pick(VERDICTS_BY_TAG[primary] || VERDICTS_BY_TAG.general);
  if (repoMeta?.repo && uglinessScore >= 80) {
    return `I peeked into ${repoMeta.repo} and immediately knit you a hazard-grade sweater. ${line}`;
  }
  return line;
}

app.get('/api/health', (_req, res) => {
  const gatewayConfigured = isGitHubConnectorConfigured();
  res.json({
    status: 'ok',
    sprite_mode: gatewayConfigured,
    github_connector_configured: gatewayConfigured,
    llm_configured: Boolean(process.env.LLM_BASE_URL || process.env.OPENAI_API_KEY),
  });
});

app.post('/api/roast', async (req, res) => {
  try {
    const { code, githubUrl } = req.body || {};
    const targetUrl =
      typeof githubUrl === 'string' && githubUrl.trim()
        ? githubUrl.trim()
        : isGitHubUrl(code)
          ? code.trim()
          : '';

    let sourceCode = '';
    let repoMeta;

    if (targetUrl) {
      const fetched = await fetchGitHubCode(targetUrl);
      sourceCode = fetched.code;
      repoMeta = fetched.repoMeta;
    } else if (typeof code === 'string' && code.trim().length > 0) {
      sourceCode = code.slice(0, 50000);
    } else {
      return res.status(400).json({
        error: 'Provide either a code snippet or a github.com URL to roast.',
      });
    }

    const heuristic = analyzeCodeHeuristically(sourceCode, 'auto');
    const smells = buildStickerSmells(sourceCode, heuristic);

    const llmResult = await requestLlmReview({
      code: sourceCode,
      heuristic,
      reroll: false,
      previousRoast: '',
    });

    const uglinessScore = llmResult?.ugliness_score ?? heuristic.ugliness_score;
    const verdict = llmResult?.roast || buildHeuristicVerdict(smells, uglinessScore, repoMeta);

    const payload = {
      verdict,
      uglinessScore,
      smells,
    };

    if (repoMeta) {
      payload.repoMeta = repoMeta;
    }

    return res.json(payload);
  } catch (err) {
    if (err instanceof GitHubConnectorError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('[API] Unexpected roast error:', err);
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
    `[Workshop] Ugly Sweater Code Reviewer listening on http://0.0.0.0:${PORT} (GitHub connector: ${
      isGitHubConnectorConfigured() ? 'sprites-github-connector' : 'public-fallback'
    })`
  );
});
