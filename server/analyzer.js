/**
 * Smart multi-language heuristic code analyzer.
 * Computes code smell metrics and an ugliness score (0-100) reliably
 * even when no LLM API key is configured or the LLM times out.
 */

export function hashCodeString(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function stripStringsAndCommentsForScan(line) {
  // Replace quoted strings with empty quotes so braces/numbers inside strings don't inflate metrics
  return line
    .replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""')
    .replace(/\/\/.*$/, '')
    .replace(/#.*$/, '');
}

function detectLanguage(code, hint = '') {
  if (hint && hint !== 'auto') return hint;
  if (/\bdef\s+\w+\s*\(.*\)\s*:/m.test(code) || /^\s*elif\s+/m.test(code)) return 'python';
  if (/:\s*(any|string|number|boolean|unknown|Record<)\b/.test(code) || /\binterface\s+\w+/.test(code)) return 'typescript';
  if (/\bfunc\s+\w+\s*\(/.test(code) && /\bpackage\s+\w+/.test(code)) return 'go';
  if (/\bfunction\b|=>|\bconst\b|\blet\b|\bvar\b/.test(code)) return 'javascript';
  return 'code';
}

function computeNestingDepth(lines, lang) {
  let maxBraceDepth = 0;
  let currentBraceDepth = 0;
  let maxIndentDepth = 0;
  let maxTernaryChain = 0;

  let indentUnit = 4;
  const nonZeroIndents = [];

  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    const expanded = rawLine.replace(/\t/g, '    ');
    const leadingSpaces = expanded.match(/^ */)[0].length;
    if (leadingSpaces > 0) nonZeroIndents.push(leadingSpaces);
  }

  if (nonZeroIndents.length > 0) {
    const smallest = Math.min(...nonZeroIndents);
    indentUnit = smallest <= 2 ? 2 : smallest <= 4 ? 4 : smallest;
  }

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Skip pure comment lines
    if (
      trimmed.startsWith('//') ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*')
    ) {
      continue;
    }

    const cleaned = stripStringsAndCommentsForScan(rawLine);

    for (const ch of cleaned) {
      if (ch === '{') {
        currentBraceDepth += 1;
        if (currentBraceDepth > maxBraceDepth) maxBraceDepth = currentBraceDepth;
      } else if (ch === '}') {
        currentBraceDepth = Math.max(0, currentBraceDepth - 1);
      }
    }

    const expanded = rawLine.replace(/\t/g, '    ');
    const leadingSpaces = expanded.match(/^ */)[0].length;
    const indentDepth = Math.floor(leadingSpaces / indentUnit);
    if (indentDepth > maxIndentDepth) maxIndentDepth = indentDepth;

    const ternaryCount = (cleaned.match(/\?/g) || []).length;
    if (ternaryCount > maxTernaryChain) maxTernaryChain = ternaryCount;
  }

  const baseDepth = lang === 'python'
    ? Math.max(maxIndentDepth, maxBraceDepth)
    : Math.max(maxBraceDepth, Math.round(maxIndentDepth * 0.9));

  return Math.min(20, Math.max(1, baseDepth + (maxTernaryChain >= 3 ? 2 : 0)));
}

function countLongFunctions(lines, lang) {
  const fnLengths = [];
  const fnPatterns = [
    /^\s*(?:export\s+)?(?:async\s+)?function\b/,
    /^\s*(?:export\s+)?(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?\([^)]*\)\s*(?::[^=]+)?=>/,
    /^\s*(?:public|private|protected|static|async|\s)*\w+\s*\([^)]*\)\s*(?::[^{]+)?\{/,
    /^\s*(?:async\s+)?def\s+\w+\s*\(/,
    /^\s*func\s+(?:\([^)]+\)\s*)?\w+\s*\(/,
  ];

  let inFn = false;
  let fnStart = 0;
  let fnBraceDepth = 0;
  let fnBaseIndent = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const trimmed = raw.trim();
    const cleaned = stripStringsAndCommentsForScan(raw);
    const expanded = raw.replace(/\t/g, '    ');
    const indent = expanded.match(/^ */)[0].length;

    const isFnStart = fnPatterns.some((re) => re.test(raw)) && !/^\s*(if|for|while|switch|catch|else)\b/.test(raw);

    if (!inFn && isFnStart) {
      inFn = true;
      fnStart = i;
      fnBaseIndent = indent;
      fnBraceDepth = (cleaned.match(/\{/g) || []).length - (cleaned.match(/\}/g) || []).length;
      continue;
    }

    if (inFn) {
      if (lang === 'python') {
        if (trimmed && !trimmed.startsWith('#') && indent <= fnBaseIndent && i > fnStart) {
          fnLengths.push(i - fnStart);
          inFn = isFnStart;
          if (inFn) {
            fnStart = i;
            fnBaseIndent = indent;
          }
        }
      } else {
        fnBraceDepth += (cleaned.match(/\{/g) || []).length - (cleaned.match(/\}/g) || []).length;
        if (fnBraceDepth <= 0 && i > fnStart) {
          fnLengths.push(i - fnStart + 1);
          inFn = false;
        }
      }
    }
  }

  if (inFn) {
    fnLengths.push(lines.length - fnStart);
  }

  let longCount = fnLengths.filter((len) => len >= 22).length;
  const maxFnLength = fnLengths.length ? Math.max(...fnLengths) : lines.length;

  // Monolithic single script with no functions but lots of logic lines
  const codeLines = lines.filter((l) => l.trim().length > 0).length;
  if (fnLengths.length === 0 && codeLines >= 35) {
    longCount = Math.max(1, Math.floor(codeLines / 30));
  }
  // Extra penalty for truly gigantic functions (60+ lines)
  if (maxFnLength >= 60) {
    longCount += Math.floor((maxFnLength - 40) / 25);
  }

  return { longCount: Math.min(20, longCount), maxFnLength, functionCount: fnLengths.length };
}

function countMissingComments(lines, functionCount) {
  let codeLines = 0;
  let commentLines = 0;
  let inBlockComment = false;

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (inBlockComment) {
      commentLines += 1;
      if (trimmed.includes('*/') || trimmed.includes('"""') || trimmed.includes("'''")) {
        inBlockComment = false;
      }
      continue;
    }

    if (
      trimmed.startsWith('//') ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('--')
    ) {
      // Ignore commented-out code disguised as comments (e.g. // const x = 1;)
      if (!/^(\/\/|#)\s*(const|let|var|return|if|for|while|console\.log|print\(|def\s)/.test(trimmed)) {
        commentLines += 1;
      }
      continue;
    }

    if (trimmed.startsWith('/*') || trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
      commentLines += 1;
      const closesSameLine =
        (trimmed.startsWith('/*') && trimmed.includes('*/', 2)) ||
        (trimmed.startsWith('"""') && trimmed.indexOf('"""', 3) !== -1) ||
        (trimmed.startsWith("'''") && trimmed.indexOf("'''", 3) !== -1);
      if (!closesSameLine) inBlockComment = true;
      continue;
    }

    codeLines += 1;
    if (/(\/\/|#)\s*[A-Za-z]/.test(trimmed)) {
      commentLines += 0.5;
    }
  }

  const expectedComments = Math.max(2, Math.ceil(codeLines / 10) + Math.max(0, functionCount - 1));
  const missing = Math.max(0, Math.round(expectedComments - commentLines));
  return Math.min(30, missing);
}

function countMagicNumbers(lines) {
  const trivial = new Set(['0', '1', '2', '-1', '0.0', '1.0', '100']);
  const found = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('*')) {
      continue;
    }
    // Skip obvious constant declarations in UPPER_SNAKE_CASE
    if (/^\s*(?:export\s+)?(?:const|final|static)\s+[A-Z0-9_]+\s*=/.test(raw)) {
      continue;
    }
    if (/^\s*[A-Z0-9_]{3,}\s*=/.test(raw)) {
      continue;
    }

    const cleaned = stripStringsAndCommentsForScan(raw);
    const matches = cleaned.match(/(?<![A-Za-z0-9_])-?\d+(?:\.\d+)?(?![A-Za-z0-9_])/g) || [];
    for (const num of matches) {
      if (!trivial.has(num)) {
        found.push(num);
      }
    }
  }

  return Math.min(40, found.length);
}

function detectExtraSmells(code, lines) {
  const smells = [];
  let bonusUgliness = 0;

  if (/\bany\b/.test(code)) {
    const anyMatches = (code.match(/:\s*any\b|\bas\s+any\b/g) || []).length;
    if (anyMatches > 0) {
      smells.push(`${anyMatches}x TypeScript 'any' escape hatch`);
      bonusUgliness += Math.min(14, anyMatches * 4);
    }
  }

  if (/\bvar\s+\w+/.test(code)) {
    smells.push("legacy 'var' declarations");
    bonusUgliness += 6;
  }

  if (/\beval\s*\(/.test(code)) {
    smells.push('unholy eval() invocation');
    bonusUgliness += 14;
  }

  if (/catch\s*\([^)]*\)\s*\{\s*\}|except\s*:\s*\n?\s*pass/m.test(code)) {
    smells.push('swallowed exceptions');
    bonusUgliness += 10;
  }

  if (/[^=!]==[^=]/.test(code)) {
    smells.push('loose == equality');
    bonusUgliness += 5;
  }

  if (/(TODO|FIXME|HACK|XXX|DON'T TOUCH|DO NOT TOUCH)/i.test(code)) {
    smells.push('desperate TODO/HACK pleas');
    bonusUgliness += 6;
  }

  const longLineCount = lines.filter((l) => l.length > 105).length;
  if (longLineCount >= 2) {
    smells.push(`${longLineCount} horizontally scrolling mega-lines`);
    bonusUgliness += Math.min(10, longLineCount * 2);
  }

  const singleLetterVars = (code.match(/\b(?:let|const|var)\s+[a-z]\b/g) || []).length;
  if (singleLetterVars >= 3) {
    smells.push('cryptic single-letter variables');
    bonusUgliness += 7;
  }

  const deepTernaries = lines.filter((l) => (l.match(/\?/g) || []).length >= 2).length;
  if (deepTernaries >= 1) {
    smells.push('nested ternary hieroglyphics');
    bonusUgliness += Math.min(10, deepTernaries * 4);
  }

  return { smells, bonusUgliness };
}

export function analyzeCodeHeuristically(code, languageHint = 'auto') {
  const normalized = String(code || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const language = detectLanguage(normalized, languageHint);

  const nesting_depth = computeNestingDepth(lines, language);
  const { longCount: long_functions, maxFnLength, functionCount } = countLongFunctions(lines, language);
  const missing_comments = countMissingComments(lines, functionCount);
  const magic_numbers = countMagicNumbers(lines);
  const { smells, bonusUgliness } = detectExtraSmells(normalized, lines);

  // Weighted ugliness calculation with smooth saturation so clean code scores 10-28,
  // moderate smells score 45-75, and true spaghetti differentiates nicely across 80-98.
  const nestingScore = Math.min(34, Math.max(0, nesting_depth - 2) * 3.2);
  const longFnScore = Math.min(22, long_functions * 10 + (maxFnLength > 30 ? Math.min(10, (maxFnLength - 30) * 0.35) : 0));
  const commentScore = Math.min(18, missing_comments * 2.1);
  const magicScore = Math.min(24, magic_numbers * 1.15);

  const rawScore = 8 + nestingScore + longFnScore + commentScore + magicScore + Math.min(20, bonusUgliness * 0.65);
  const ugliness_score = Math.max(8, Math.min(99, Math.round(rawScore)));

  return {
    language,
    lineCount: lines.length,
    ugliness_score,
    metrics: {
      nesting_depth,
      long_functions,
      missing_comments,
      magic_numbers,
    },
    extra_smells: smells,
    code_hash: hashCodeString(normalized.trim()),
  };
}
