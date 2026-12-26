import { SECRET_STICKER, STICKERS, type StickerCategory, type StickerConfig } from '../config/stickers.ts';

export interface PlacedSticker {
  id: string;
  sticker: StickerConfig;
  zoneId: string;
  /** Center X position inside the sweater frame (percentage 0-100) */
  x: number;
  /** Center Y position inside the sweater frame (percentage 0-100) */
  y: number;
  /** Natural pixel jitter offset (±8px) */
  jitterX: number;
  /** Natural pixel jitter offset (±8px) */
  jitterY: number;
  /** Slight playful rotation in degrees (±14deg) */
  rotation: number;
  /** Individual scale tweak */
  scale: number;
  /** Staggered spring entrance delay in ms */
  delayMs: number;
  /** Short witty explanation of why this sticker was slapped onto the sweater */
  reason: string;
  /** Specific code-smell category tied to this sticker */
  smellTag: StickerCategory;
}

export interface RepoMeta {
  repo: string;
  files: string[];
  via: string;
}

export interface RoastResult {
  verdict: string;
  stickers: PlacedSticker[];
  usedSnippet: string;
  isDemo: boolean;
  tags: StickerCategory[];
  uglinessScore: number;
  uglinessLabel: string;
  repoMeta?: RepoMeta;
}

interface DetectedSmell {
  tag: StickerCategory;
  reason: string;
  weight: number;
}

export interface SamplePreset {
  id: string;
  title: string;
  subtitle: string;
  code: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'production-prayer',
    title: 'Production Prayer (Default Chaos)',
    subtitle: 'localhost URL, any, uncleaned setInterval, empty catch',
    code: `const API_URL = "http://localhost:8080/prod";
try {
  const result: any = deploy(API_URL, 3000, 99);
  setInterval(() => fetch(API_URL), 500);
  console.log('it works???', result);
} catch (e) { /* pray */ }`,
  },
  {
    id: 'pyramid-of-doom',
    title: 'Pyramid of Doom',
    subtitle: 'Deeply nested if/else spaghetti + magic numbers',
    code: `function calculateDiscount(user, cart, tier) {
  if (user) {
    if (cart.items.length > 0) {
      if (tier === 3) {
        if (cart.total > 199) {
          if (user.years >= 5) {
            return cart.total * 0.72 - 17;
          } else {
            return cart.total * 0.85;
          }
        } else {
          return cart.total - 9;
        }
      }
    }
  }
  return cart.total * 1.08;
}`,
  },
  {
    id: 'console-log-debugging',
    title: 'Console.log Debugging',
    subtitle: 'console.log("here1"), var, and giant function bloat',
    code: `function processOrder(order, user, taxRate) {
  var total = 0;
  console.log("here1");
  var items = order.items;
  console.log("here2", items);
  for (var i = 0; i < items.length; i++) {
    console.log("here3", i);
    total = total + items[i].price;
  }
  var finalTotal = total + total * taxRate;
  console.log("here4", finalTotal);
  console.log("why is this negative???", user);
  // TODO: remove logs before demo
  return finalTotal;
}`,
  },
  {
    id: 'ts-any-escape',
    title: 'TypeScript any Escape',
    subtitle: 'Abusing as any, @ts-ignore, and 1-letter names',
    code: `// @ts-ignore
function f(a: any, b: any, c: any, d: any, e: any) {
  // @ts-ignore
  const x = (a as any).data as any;
  const y = (b as any)?.val ?? 42;
  const z = (x as any) + (y as any);
  return z as any;
}`,
  },
  {
    id: 'actually-clean-code',
    title: 'Actually Clean Code (Nice List)',
    subtitle: 'Well-typed, documented, zero code smells',
    code: `/**
 * Formats a greeting message for a signed-in user.
 */
export function formatGreeting(name: string): string {
  const trimmed = name.trim();
  const displayName = trimmed || 'friend';
  return \`Happy Holidays, \${displayName}!\`;
}`,
  },
];

export const DEMO_SNIPPETS = SAMPLE_PRESETS.slice(0, 4).map((p) => p.code);

const ROASTS_BY_TAG: Record<StickerCategory, string[]> = {
  nesting: [
    'Even my sleigh route has fewer nested turns than this.',
    'This indentation just fell off the edge of the roof.',
    'I tried reading three braces deep and lost the will to say ho-ho-ho.',
    'Folded deeper than a fruitcake wrapper from 1998.',
  ],
  spaghetti: [
    'This control flow looks like a yarn ball after a kitten attack.',
    'Untangling these branches is going to take me until Easter.',
    'I pulled one thread and the entire chimney collapsed.',
  ],
  bug: [
    'You wrapped a runtime crash in a bow and called it a feature.',
    'Bold choice to ship hope as your primary error-handling strategy.',
    'Rudolph’s nose isn’t bright enough to illuminate this stack trace.',
  ],
  any: [
    'Sprinkling `any` on TypeScript is like putting duct tape over a smoke alarm.',
    'The compiler asked for types and you handed it a blank gift tag.',
    'Using `any` disables every guardrail between you and the naughty list.',
  ],
  catch: [
    'Empty catch blocks are just sweeping coal under the fireplace.',
    'Swallowing errors silently won’t make them disappear—just ask the snowman.',
    'That catch block is working hard to pretend nothing is on fire.',
  ],
  todo: [
    'That TODO comment is older than my newest reindeer.',
    'Future-you is definitely ending up on the naughty list for this.',
    'Leaving a "temporary hack" in December is a declaration of war.',
    'I’ll check back next Christmas to see if you finally fixed it.',
  ],
  legacy: [
    'This snippet smells like warm eggnog and unresolved merge conflicts.',
    'Even the elves refuse to touch this without hazard pay.',
    'Carbon-dated to a simpler time when nobody used linters.',
    'I put this on a sweater because no museum would accept it.',
  ],
  leak: [
    'Your memory usage is melting faster than Frosty in July.',
    'That uncleaned listener is going to outlive all of us.',
    'I gave the garbage collector a cup of cocoa and told it good luck.',
  ],
  config: [
    'Hardcoding localhost in production? Bold strategy for Christmas Eve.',
    'That config string is held together with glowing USB cables and faith.',
    'Put that secret in an env var before the elves start roasting you.',
  ],
  magic: [
    'That magic number is doing more heavy lifting than my entire sleigh team.',
    'I’m not mad about the hardcoded hack. I’m just deeply tired.',
    'Held together by festive spirit and pure statistical improbability.',
    'No one knows why it works, so naturally nobody dares breathe near it.',
  ],
  console: [
    'Shipping console.log as observability is peak holiday optimism.',
    'Your browser console is basically screaming carols into the void.',
    'Debug prints left behind like unwrapped candy canes.',
  ],
  vibe: [
    'Pure vibes, zero guardrails, maximum chimney impact.',
    'Shipped straight from the "works on my sleigh" branch.',
    'A bold little crime scene disguised as source code.',
    'I poured myself an extra cocoa just to survive reading this.',
  ],
  chaos: [
    'I ran out of yarn trying to cover all the questionable choices here.',
    'This code gave three elves a thousand-yard stare.',
    'Looks like a cat walked across the keyboard and then pushed to main.',
    'Straight onto the ugly sweater. No appeals.',
  ],
  general: [
    'Technically it compiles. Spiritually, it needs a nap.',
    'Short snippet, astonishing density of regret.',
    'I’ve seen cleaner logic written in frost on a window.',
    'Wear this sweater with the lights dimmed.',
  ],
};

/**
 * 6 predefined anchor zones strictly inside the sweater torso.
 * Coordinates are percentages (x, y) inside the display frame so stickers
 * never overlap each other and never spill onto the sleeves, collar, or hem.
 */
const TORSO_ZONES: Array<{ id: string; x: number; y: number }> = [
  { id: 'upper-left-chest', x: 38.5, y: 32 },
  { id: 'upper-right-chest', x: 61.5, y: 32 },
  { id: 'center-chest', x: 50, y: 48 },
  { id: 'lower-left-torso', x: 38, y: 63 },
  { id: 'lower-right-torso', x: 62, y: 63 },
  { id: 'center-bottom', x: 50, y: 73 },
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function stripCommentsAndStrings(code: string): string {
  // Remove block comments, line comments, and quoted strings so braces/numbers inside them aren't counted
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/^\s*#[^\n]*/gm, '')
    .replace(/(["'`])(?:\\.|(?!\1)[^\\\n])*\1/g, '""');
}

function countMaxIndentDepth(code: string): number {
  const lines = code.split(/\r?\n/);
  const nonZeroIndents: number[] = [];
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//') || trimmed.startsWith('*')) {
      continue;
    }
    const expanded = raw.replace(/\t/g, '    ');
    const spaces = expanded.match(/^ */)?.[0].length ?? 0;
    if (spaces > 0) nonZeroIndents.push(spaces);
  }
  if (nonZeroIndents.length === 0) return 0;
  const minIndent = Math.min(...nonZeroIndents);
  const unit = minIndent <= 2 ? 2 : 4;
  return Math.max(...nonZeroIndents.map((s) => Math.floor(s / unit)));
}

function countMaxBraceDepth(code: string): number {
  const cleaned = stripCommentsAndStrings(code);
  let depth = 0;
  let maxDepth = 0;
  for (const ch of cleaned) {
    if (ch === '{') {
      depth += 1;
      if (depth > maxDepth) maxDepth = depth;
    } else if (ch === '}') {
      depth = Math.max(0, depth - 1);
    }
  }
  return maxDepth;
}

function detectSmells(code: string): DetectedSmell[] {
  const smells: DetectedSmell[] = [];
  const lower = code.toLowerCase();
  const lines = code.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const strippedCode = stripCommentsAndStrings(code);

  // Spaghetti nesting / deep brace or Python indent depth -> Yarn Ball
  const ifMatches = strippedCode.match(/\bif\s*[\s(]/g)?.length ?? 0;
  const isPython = /^\s*(?:def\s+\w+\s*\(|class\s+\w+|elif\s+|except\b)/m.test(code);
  const maxDepth = isPython
    ? Math.max(countMaxBraceDepth(code), countMaxIndentDepth(code))
    : countMaxBraceDepth(code);
  if (ifMatches >= 2 || maxDepth >= 3) {
    const count = Math.max(ifMatches, maxDepth);
    smells.push({
      tag: 'spaghetti',
      reason:
        ifMatches >= 2
          ? `Spaghetti nesting: ${ifMatches} nested if-statements tangled together.`
          : `Spaghetti nesting: ${count} levels of nesting depth.`,
      weight: Math.min(26, 10 + count * 4),
    });
  }

  // Empty catch / swallowed error -> Burnt-Out Star
  if (/catch\s*\([^)]*\)\s*\{\s*(\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\s*)?\}/.test(code)) {
    smells.push({
      tag: 'catch',
      reason: 'Empty catch block sweeping errors under the rug.',
      weight: 18,
    });
  }

  // TypeScript `any` types / @ts-ignore -> Fairy Light Bug
  const anyMatches = code.match(/(:\s*any\b|\bas\s+any\b|<any>)/g)?.length ?? 0;
  const tsIgnoreMatches = code.match(/@ts-(?:ignore|nocheck)/g)?.length ?? 0;
  if (anyMatches > 0 || tsIgnoreMatches > 0) {
    const parts: string[] = [];
    if (anyMatches > 0) parts.push(`${anyMatches} 'any' type${anyMatches > 1 ? 's' : ''}`);
    if (tsIgnoreMatches > 0) parts.push(`${tsIgnoreMatches} @ts-ignore`);
    smells.push({
      tag: 'any',
      reason: `${parts.join(' and ')} dodging the TypeScript compiler.`,
      weight: Math.min(24, 9 + anyMatches * 4 + tsIgnoreMatches * 6),
    });
  }

  // Cryptic 1-letter variable names (excluding common loop counter i/j/k)
  const oneLetterDecls = code.match(/\b(?:const|let|var)\s+[a-hln-z]\b/g)?.length ?? 0;
  if (oneLetterDecls >= 2) {
    smells.push({
      tag: 'chaos',
      reason: `${oneLetterDecls} cryptic 1-letter variable names hiding in plain sight.`,
      weight: 12,
    });
  }

  // Memory leaks / uncleaned timers or listeners -> Melting Snowman
  if (/setinterval\s*\(|addeventlistener\s*\(/.test(lower)) {
    smells.push({
      tag: 'leak',
      reason: 'Potential memory leak: uncleaned timer or event listener.',
      weight: 18,
    });
  }

  // Hardcoded configs / localhost / URLs / IP ports -> Stressed USB Reindeer
  const configMatch = code.match(/localhost(?::\d+)?|127\.0\.0\.1(?::\d+)?|https?:\/\/[^\s"'`]+|api[_-]?key|secret/i);
  if (configMatch) {
    smells.push({
      tag: 'config',
      reason: `Hardcoded config "${configMatch[0].slice(0, 24)}" tangled right in code.`,
      weight: 15,
    });
  }

  // Magic numbers (excluding 0, 1, 2, -1; comments & strings stripped) -> Lopsided Neon Tree
  const rawNums = strippedCode.match(/(?<![A-Za-z0-9_])(?:-?\d+(?:\.\d+)?)(?![A-Za-z0-9_])/g) ?? [];
  const magicNums = Array.from(new Set(rawNums.filter((n) => !['0', '1', '2', '-1'].includes(n))));
  if (magicNums.length > 0) {
    smells.push({
      tag: 'magic',
      reason:
        magicNums.length === 1
          ? `Unexplained magic number ${magicNums[0]}.`
          : `${magicNums.length} mystery magic numbers (${magicNums.slice(0, 2).join(', ')}).`,
      weight: Math.min(18, 7 + magicNums.length * 4),
    });
  }

  // eval() or location.reload() -> Fairy Light Bug
  if (/eval\s*\(/.test(lower)) {
    smells.push({
      tag: 'bug',
      reason: 'Calling eval() in broad daylight.',
      weight: 22,
    });
  } else if (/location\.reload/.test(lower)) {
    smells.push({
      tag: 'bug',
      reason: 'Full-page reload used as state management.',
      weight: 16,
    });
  }

  // console.log / setTimeout vibes -> Derpy Santa Fox
  if (/console\.log/.test(lower)) {
    smells.push({
      tag: 'console',
      reason: 'Debugging with console.log left in production.',
      weight: 11,
    });
  } else if (/settimeout/.test(lower)) {
    smells.push({
      tag: 'vibe',
      reason: 'Fixing race conditions with setTimeout vibes.',
      weight: 12,
    });
  }

  // Legacy `var` or loose equality `==` / `!=` -> Exhausted Santa
  const legacyMatch = code.match(/\bvar\b|==\s*(?:true|false)|!\s*false|(?<![=!])==(?!=)|!=(?!=)/);
  if (legacyMatch) {
    smells.push({
      tag: 'legacy',
      reason: `Vintage "${legacyMatch[0].trim()}" straight out of 2012.`,
      weight: 14,
    });
  }

  // TODO / FIXME / hack comments -> Exhausted Santa / Reindeer
  const todoMatch = code.match(/\b(TODO|FIXME|HACK|XXX)\b/i);
  if (todoMatch) {
    smells.push({
      tag: 'todo',
      reason: `A "${todoMatch[1].toUpperCase()}" promise future-you will ignore.`,
      weight: 13,
    });
  }

  // Giant function / too many parameters -> Melting Snowman
  const paramMatch = code.match(/function\s+\w*\s*\(([^)]*)\)|\(([^)]*)\)\s*=>/);
  const paramList = (paramMatch?.[1] ?? paramMatch?.[2] ?? '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const codeWithoutComments = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '').trim();
  const codeLines = codeWithoutComments.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (paramList.length >= 5) {
    smells.push({
      tag: 'chaos',
      reason: `Function juggling ${paramList.length} parameters at once.`,
      weight: 16,
    });
  } else if (codeLines.length >= 9 || codeWithoutComments.length > 320) {
    smells.push({
      tag: 'leak',
      reason: `Cramming ${codeLines.length} lines into one overgrown function.`,
      weight: 14,
    });
  }

  // Missing comments -> general fallback
  const hasComment = /\/\/|\/\*|#\s/.test(code);
  if (!hasComment && (lines.length >= 2 || code.length >= 55)) {
    smells.push({
      tag: 'general',
      reason: 'Zero comments explaining what this even does.',
      weight: 11,
    });
  }

  return smells;
}

function padFallbackSmells(smells: DetectedSmell[]): DetectedSmell[] {
  const padded = [...smells];
  const fallbackPool: DetectedSmell[] = [
    { tag: 'vibe', reason: 'Shipped straight on holiday vibes.', weight: 6 },
    { tag: 'spaghetti', reason: 'Suspiciously tangled logic energy.', weight: 7 },
    { tag: 'legacy', reason: 'Code that smells like stale eggnog.', weight: 7 },
    { tag: 'config', reason: 'Hardcoded optimism baked right in.', weight: 6 },
    { tag: 'general', reason: 'Technically compiles, spiritually weeping.', weight: 5 },
  ];

  for (const fb of fallbackPool) {
    if (padded.length >= 5) break;
    if (!padded.some((s) => s.reason === fb.reason)) {
      padded.push(fb);
    }
  }
  return padded;
}

function scoreUgliness(smells: DetectedSmell[], code: string): { score: number; label: string } {
  if (smells.length === 0) {
    return { score: 8, label: 'NICE LIST' };
  }
  const realWeight = smells.reduce((sum, s) => sum + s.weight, 0);
  const densityBonus = Math.min(18, Math.floor((code.match(/[;{}()]/g)?.length ?? 0) * 0.9));
  const raw = 28 + realWeight + densityBonus;
  const score = Math.max(24, Math.min(99, Math.round(raw)));

  let label = 'QUESTIONABLE';
  if (score >= 85) label = 'HIDEOUS';
  else if (score >= 70) label = 'CURSED';
  else if (score >= 50) label = 'TACKY';

  return { score, label };
}

function pickStickerForSmell(smell: DetectedSmell, usedIds: Set<string>): StickerConfig {
  const unused = STICKERS.filter((s) => !usedIds.has(s.id));
  const primaryMatch = unused.filter((s) => s.tags[0] === smell.tag);
  const anyMatch = unused.filter((s) => s.tags.includes(smell.tag));
  const pool =
    primaryMatch.length > 0
      ? primaryMatch
      : anyMatch.length > 0
        ? anyMatch
        : unused.length > 0
          ? unused
          : STICKERS;
  const chosen = pickRandom(pool);
  usedIds.add(chosen.id);
  return chosen;
}

function placeStickersForSmells(smells: DetectedSmell[]): PlacedSticker[] {
  const chosenZones = shuffle(TORSO_ZONES).slice(0, smells.length);
  const usedStickerIds = new Set<string>();

  return smells.map((smell, index) => {
    const zone = chosenZones[index] ?? TORSO_ZONES[index % TORSO_ZONES.length];
    const sticker = pickStickerForSmell(smell, usedStickerIds);
    // Tiny natural jitter: ±8px offset, ±14deg rotation
    const jitterX = Math.round((Math.random() * 2 - 1) * 8);
    const jitterY = Math.round((Math.random() * 2 - 1) * 8);
    const rotation = Number(((Math.random() * 2 - 1) * 14).toFixed(1));
    const scale = Number(((sticker.scale ?? 1) * (0.94 + Math.random() * 0.08)).toFixed(2));

    return {
      id: `${sticker.id}-${Date.now()}-${index}`,
      sticker,
      zoneId: zone.id,
      x: zone.x,
      y: zone.y,
      jitterX,
      jitterY,
      rotation,
      scale,
      delayMs: index * 85,
      reason: smell.reason,
      smellTag: smell.tag,
    };
  });
}

function buildVerdict(tags: StickerCategory[]): string {
  const primary = pickRandom(tags);
  const pool = ROASTS_BY_TAG[primary] ?? ROASTS_BY_TAG.general;
  return pickRandom(pool);
}

export const SECRET_SPRITE_REASON =
  'Secret Hack-mas Sprite unlocked! +100% illegal holiday vibe.';

export function hasSecretTriggerKeyword(code: string): boolean {
  return /hackmas|sprite|fly\.io/i.test(code);
}

export function createSecretPlacedSticker(existingStickers: PlacedSticker[]): PlacedSticker {
  const preferredOrder = [
    'upper-right-chest',
    'center-chest',
    'upper-left-chest',
    'lower-right-torso',
    'lower-left-torso',
    'center-bottom',
  ];

  // Pick the anchor zone furthest from the stickers' current (x, y) positions
  // so the secret sticker never spawns on top of a dragged sticker.
  let bestZone = TORSO_ZONES.find((z) => z.id === preferredOrder[0]) ?? TORSO_ZONES[2];
  if (existingStickers.length > 0) {
    let bestMinDist = -1;
    for (const zoneId of preferredOrder) {
      const candidate = TORSO_ZONES.find((z) => z.id === zoneId);
      if (!candidate) continue;
      let minDist = Infinity;
      for (const existing of existingStickers) {
        const dist = Math.hypot(candidate.x - existing.x, candidate.y - existing.y);
        if (dist < minDist) minDist = dist;
      }
      if (minDist > bestMinDist + 0.01) {
        bestMinDist = minDist;
        bestZone = candidate;
      }
    }
  }

  return {
    id: `${SECRET_STICKER.id}-${Date.now()}`,
    sticker: SECRET_STICKER,
    zoneId: bestZone.id,
    x: bestZone.x,
    y: bestZone.y,
    jitterX: 0,
    jitterY: 0,
    rotation: 6,
    scale: SECRET_STICKER.scale ?? 1.18,
    delayMs: 120,
    reason: SECRET_SPRITE_REASON,
    smellTag: 'vibe',
  };
}

export function attachSecretSticker(existingStickers: PlacedSticker[]): PlacedSticker[] {
  if (existingStickers.some((item) => item.sticker.id === SECRET_STICKER.id)) {
    return existingStickers;
  }
  return [...existingStickers, createSecretPlacedSticker(existingStickers)];
}

export function isGitHubUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      (host === 'github.com' || host === 'www.github.com')
    );
  } catch {
    return false;
  }
}

function getUglinessLabel(score: number): string {
  if (score <= 15) return 'NICE LIST';
  if (score >= 85) return 'HIDEOUS';
  if (score >= 70) return 'CURSED';
  if (score >= 50) return 'TACKY';
  return 'QUESTIONABLE';
}

const VALID_STICKER_TAGS = new Set<StickerCategory>([
  'nesting',
  'spaghetti',
  'bug',
  'any',
  'catch',
  'todo',
  'legacy',
  'leak',
  'config',
  'magic',
  'console',
  'vibe',
  'chaos',
  'general',
]);

function mapApiSmells(rawSmells: unknown): DetectedSmell[] {
  if (!Array.isArray(rawSmells)) return [];
  return rawSmells
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const candidateTag = String(item.tag ?? 'general') as StickerCategory;
      return {
        tag: VALID_STICKER_TAGS.has(candidateTag) ? candidateTag : 'general',
        reason: typeof item.reason === 'string' && item.reason.trim() ? item.reason.trim() : 'Suspicious code smell detected.',
        weight: typeof item.weight === 'number' && Number.isFinite(item.weight) ? item.weight : 10,
      };
    });
}

function buildResultFromApiPayload(
  payload: Record<string, unknown>,
  usedSnippet: string
): RoastResult {
  const rawScore = Number(payload.uglinessScore);
  const uglinessScore = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(99, Math.round(rawScore)))
    : 50;
  const uglinessLabel = getUglinessLabel(uglinessScore);
  const verdict =
    typeof payload.verdict === 'string' && payload.verdict.trim()
      ? payload.verdict.trim()
      : 'Santa took one look at this repo and reached for the thickest yarn.';

  const apiSmells = mapApiSmells(payload.smells);
  const repoMetaRaw = payload.repoMeta;
  const repoMeta: RepoMeta | undefined =
    repoMetaRaw &&
    typeof repoMetaRaw === 'object' &&
    typeof (repoMetaRaw as Record<string, unknown>).repo === 'string' &&
    typeof (repoMetaRaw as Record<string, unknown>).via === 'string'
      ? {
          repo: (repoMetaRaw as Record<string, unknown>).repo as string,
          files: Array.isArray((repoMetaRaw as Record<string, unknown>).files)
            ? ((repoMetaRaw as Record<string, unknown>).files as unknown[]).map(String)
            : [],
          via: (repoMetaRaw as Record<string, unknown>).via as string,
        }
      : undefined;

  if (apiSmells.length === 0) {
    const cleanSticker = STICKERS.find((s) => s.id === 'sticker-star') ?? STICKERS[0];
    return {
      verdict,
      stickers: [
        {
          id: `${cleanSticker.id}-${Date.now()}-clean`,
          sticker: cleanSticker,
          zoneId: 'center-chest',
          x: 50,
          y: 46,
          jitterX: 0,
          jitterY: 0,
          rotation: -3,
          scale: 1.0,
          delayMs: 0,
          reason: 'Clean, typed, and commented! Gold star for the Nice List.',
          smellTag: 'general',
        },
      ],
      usedSnippet,
      isDemo: false,
      tags: ['general'],
      uglinessScore,
      uglinessLabel,
      repoMeta,
    };
  }

  const detected = padFallbackSmells(apiSmells);
  const maxUnique = Math.min(TORSO_ZONES.length, STICKERS.length);
  const stickerCount = Math.min(
    maxUnique,
    Math.max(Math.min(4, maxUnique), Math.min(5, detected.length))
  );
  const selectedSmells = detected.slice(0, stickerCount);
  const stickers = placeStickersForSmells(selectedSmells);
  const tags = Array.from(new Set(selectedSmells.map((s) => s.tag)));

  return {
    verdict,
    stickers,
    usedSnippet,
    isDemo: false,
    tags,
    uglinessScore,
    uglinessLabel,
    repoMeta,
  };
}

/**
 * Single-function analyzer interface.
 * -----------------------------------
 * When given a `https://github.com/...` URL, calls `POST /api/roast` (which
 * routes through the Fly.io Sprites GitHub Connector when configured).
 * Falls back cleanly to the local client analyzer if `/api/roast` is unreachable.
 */
export async function analyzeCode(input: string): Promise<RoastResult> {
  const trimmed = input.trim();
  if (isGitHubUrl(trimmed)) {
    let response: Response | null = null;
    try {
      response = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ githubUrl: trimmed }),
      });
    } catch {
      // Backend unreachable (e.g., static preview without server) — fall back locally below.
      response = null;
    }

    if (response) {
      if (response.ok) {
        const payload = (await response.json()) as Record<string, unknown>;
        return buildResultFromApiPayload(payload, trimmed);
      }

      let errorMessage = 'Could not fetch code from that GitHub URL.';
      try {
        const errBody = (await response.json()) as { error?: string };
        if (errBody?.error) errorMessage = errBody.error;
      } catch {
        // Keep default message
      }
      throw new Error(errorMessage);
    }
  }

  const isDemo = trimmed.length === 0;
  const usedSnippet = isDemo ? pickRandom(DEMO_SNIPPETS) : trimmed;

  const realSmells = detectSmells(usedSnippet);
  if (realSmells.length === 0) {
    const cleanSticker = STICKERS.find((s) => s.id === 'sticker-star') ?? STICKERS[0];
    const stickers: PlacedSticker[] = [
      {
        id: `${cleanSticker.id}-${Date.now()}-clean`,
        sticker: cleanSticker,
        zoneId: 'center-chest',
        x: 50,
        y: 46,
        jitterX: 0,
        jitterY: 0,
        rotation: -3,
        scale: 1.0,
        delayMs: 0,
        reason: 'Clean, typed, and commented! Gold star for the Nice List.',
        smellTag: 'general',
      },
    ];
    return {
      verdict: 'Well-typed, commented, and zero smells? I almost spilled my eggnog. Nice list!',
      stickers,
      usedSnippet,
      isDemo,
      tags: ['general'],
      uglinessScore: 8,
      uglinessLabel: 'NICE LIST',
    };
  }

  const detected = padFallbackSmells(realSmells);
  const maxUnique = Math.min(TORSO_ZONES.length, STICKERS.length);
  const stickerCount = Math.min(
    maxUnique,
    Math.max(Math.min(4, maxUnique), Math.min(5, detected.length))
  );
  const selectedSmells = detected.slice(0, stickerCount);
  const stickers = placeStickersForSmells(selectedSmells);
  const tags = Array.from(new Set(selectedSmells.map((s) => s.tag)));
  const verdict = buildVerdict(tags);
  const { score: uglinessScore, label: uglinessLabel } = scoreUgliness(realSmells, usedSnippet);

  return {
    verdict,
    stickers,
    usedSnippet,
    isDemo,
    tags,
    uglinessScore,
    uglinessLabel,
  };
}
