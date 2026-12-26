/**
 * Fly.io Sprites GitHub Connector client.
 *
 * Routes GitHub REST API requests through `process.env.SPRITES_GITHUB_GATEWAY`
 * (e.g. http://sprite.internal/v1/gateway/github/<connection_id> on Sprites 2,
 * or https://api.sprites.dev/v1/gateway/github/<connection_id> on Sprites 1)
 * with NO Authorization header and NO GITHUB_TOKEN stored on disk.
 *
 * When SPRITES_GITHUB_GATEWAY is unset (local dev only), falls back to
 * unauthenticated https://api.github.com and reports `via: 'github-public-fallback'`.
 */

const MAX_COMBINED_BYTES = 12 * 1024;
const MAX_REPO_FILES = 6;
const MAX_SINGLE_FILE_BYTES = 120 * 1024;
const REQUEST_TIMEOUT_MS = 12000;

const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  '.git',
  '.next',
  '.nuxt',
  'coverage',
  'vendor',
  '__pycache__',
  '.venv',
  'venv',
  'target',
  'out',
]);

const SKIP_FILES = new Set([
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'bun.lockb',
  'bun.lock',
  'cargo.lock',
  'gemfile.lock',
  'poetry.lock',
  'composer.lock',
  'go.sum',
  'pipfile.lock',
  '.ds_store',
  'thumbs.db',
]);

const SKIP_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.svg',
  '.ico',
  '.bmp',
  '.pdf',
  '.zip',
  '.tar',
  '.gz',
  '.7z',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
  '.otf',
  '.mp3',
  '.mp4',
  '.wav',
  '.ogg',
  '.webm',
  '.mov',
  '.exe',
  '.dll',
  '.so',
  '.dylib',
  '.bin',
  '.dat',
  '.class',
  '.pyc',
  '.o',
  '.a',
  '.db',
  '.sqlite',
  '.map',
  '.lock',
]);

const CODE_EXTENSION_PRIORITY = new Map([
  ['.ts', 1],
  ['.tsx', 1],
  ['.js', 1],
  ['.jsx', 1],
  ['.mjs', 1],
  ['.cjs', 1],
  ['.py', 1],
  ['.go', 1],
  ['.rs', 1],
  ['.java', 2],
  ['.rb', 2],
  ['.php', 2],
  ['.c', 2],
  ['.cpp', 2],
  ['.h', 2],
  ['.hpp', 2],
  ['.cs', 2],
  ['.swift', 2],
  ['.kt', 2],
  ['.vue', 2],
  ['.svelte', 2],
  ['.sql', 3],
  ['.sh', 3],
  ['.css', 3],
  ['.html', 3],
  ['.json', 4],
  ['.yml', 4],
  ['.yaml', 4],
  ['.toml', 4],
]);

export class GitHubConnectorError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'GitHubConnectorError';
    this.status = status;
  }
}

export function getGitHubGatewayConfig() {
  const gateway = (process.env.SPRITES_GITHUB_GATEWAY || '').trim().replace(/\/+$/, '');
  if (gateway) {
    return {
      baseUrl: gateway,
      via: 'sprites-github-connector',
      isGateway: true,
    };
  }
  return {
    baseUrl: 'https://api.github.com',
    via: 'github-public-fallback',
    isGateway: false,
  };
}

export function isGitHubConnectorConfigured() {
  return getGitHubGatewayConfig().isGateway;
}

export function isGitHubUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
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

export function parseGitHubUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new GitHubConnectorError('Please provide a valid GitHub URL.', 400);
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new GitHubConnectorError(
      'That does not look like a valid GitHub URL. Try https://github.com/owner/repo or a /blob/ file link.',
      400
    );
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') {
    throw new GitHubConnectorError(
      'Only github.com URLs are supported (repo root or /blob/<branch>/<file>).',
      400
    );
  }

  const segments = parsed.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length < 2) {
    throw new GitHubConnectorError(
      'Incomplete GitHub URL. Include both owner and repository (e.g. https://github.com/owner/repo).',
      400
    );
  }

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, '');
  if (!owner || !repo) {
    throw new GitHubConnectorError('Could not read owner or repository name from that GitHub URL.', 400);
  }

  if (segments[2] === 'blob' && segments.length >= 5) {
    const ref = decodeURIComponent(segments[3]);
    const filePath = segments.slice(4).map((s) => decodeURIComponent(s)).join('/');
    return { type: 'blob', owner, repo, ref, filePath };
  }

  if (segments[2] === 'tree' && segments.length >= 4) {
    const ref = decodeURIComponent(segments[3]);
    const subPath = segments.slice(4).map((s) => decodeURIComponent(s)).join('/');
    return { type: 'repo', owner, repo, ref, subPath };
  }

  return { type: 'repo', owner, repo, ref: null, subPath: '' };
}

function getExtension(filePath) {
  const base = filePath.split('/').pop() || '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return '';
  return base.slice(dot).toLowerCase();
}

function shouldSkipPath(filePath) {
  const parts = filePath.split('/').filter(Boolean);
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (SKIP_DIRS.has(parts[i].toLowerCase())) return true;
  }
  const fileName = (parts[parts.length - 1] || '').toLowerCase();
  if (!fileName || SKIP_FILES.has(fileName)) return true;
  if (fileName.endsWith('.min.js') || fileName.endsWith('.min.css')) return true;
  const ext = getExtension(fileName);
  if (ext && SKIP_EXTENSIONS.has(ext)) return true;
  return false;
}

function decodeBase64Content(raw) {
  const clean = String(raw || '').replace(/\s+/g, '');
  return Buffer.from(clean, 'base64').toString('utf8');
}

function encodeRepoPath(filePath) {
  return filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

async function githubFetchJson(apiPath, baseUrl, via) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const url = `${baseUrl}${apiPath}`;

  try {
    // Intentionally NO Authorization header — Sprites gateway injects credentials transparently.
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ugly-sweater-code-reviewer/1.0',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 403) {
        const msg =
          via === 'sprites-github-connector'
            ? 'GitHub returned 403 via Sprites connector. Check that this connection has read access to the repository.'
            : 'GitHub rate-limited or blocked access (403). Configure SPRITES_GITHUB_GATEWAY via Fly.io Sprites to avoid anonymous limits or inspect private repos.';
        throw new GitHubConnectorError(msg, 403);
      }
      if (response.status === 404) {
        throw new GitHubConnectorError(
          'GitHub could not find that repository, branch, or file (404). Double-check the URL.',
          404
        );
      }
      if (response.status === 401) {
        throw new GitHubConnectorError(
          'GitHub rejected the request as unauthorized (401). Check your Fly.io Sprites GitHub Connector.',
          401
        );
      }
      throw new GitHubConnectorError(
        `GitHub API responded with status ${response.status}. Please try again shortly.`,
        response.status >= 400 && response.status < 600 ? response.status : 502
      );
    }

    return await response.json();
  } catch (err) {
    if (err instanceof GitHubConnectorError) throw err;
    if (err?.name === 'AbortError') {
      throw new GitHubConnectorError('Timed out waiting for GitHub to respond. Please try again.', 504);
    }
    throw new GitHubConnectorError(`Failed to reach GitHub API: ${err?.message || 'network error'}.`, 502);
  } finally {
    clearTimeout(timer);
  }
}

function truncateToBytes(text, maxBytes) {
  const buf = Buffer.from(text, 'utf8');
  if (buf.length <= maxBytes) return text;
  return buf.subarray(0, maxBytes).toString('utf8');
}

export async function fetchGitHubCode(githubUrl) {
  const parsed = parseGitHubUrl(githubUrl);
  const { baseUrl, via } = getGitHubGatewayConfig();
  const repoFull = `${parsed.owner}/${parsed.repo}`;

  if (parsed.type === 'blob') {
    if (shouldSkipPath(parsed.filePath)) {
      throw new GitHubConnectorError(
        `Skipped "${parsed.filePath}" because lockfiles, build outputs, and binary files are not roastable.`,
        422
      );
    }

    const encodedPath = encodeRepoPath(parsed.filePath);
    const refQuery = parsed.ref ? `?ref=${encodeURIComponent(parsed.ref)}` : '';
    const data = await githubFetchJson(
      `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/contents/${encodedPath}${refQuery}`,
      baseUrl,
      via
    );

    if (Array.isArray(data) || data?.type !== 'file' || typeof data?.content !== 'string') {
      throw new GitHubConnectorError(
        `Could not read file contents for "${parsed.filePath}". Make sure the URL points to a text source file.`,
        422
      );
    }

    const decoded = decodeBase64Content(data.content);
    if (decoded.includes('\0')) {
      throw new GitHubConnectorError(`"${parsed.filePath}" looks like a binary file, not source code.`, 422);
    }

    return {
      code: truncateToBytes(decoded, MAX_COMBINED_BYTES),
      repoMeta: {
        repo: repoFull,
        files: [data.path || parsed.filePath],
        via,
      },
    };
  }

  // Repository URL (or /tree/<ref>/<subPath>)
  let branch = parsed.ref;
  if (!branch) {
    const repoInfo = await githubFetchJson(
      `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`,
      baseUrl,
      via
    );
    branch = repoInfo?.default_branch || 'main';
  }

  const treeData = await githubFetchJson(
    `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    baseUrl,
    via
  );

  const rawEntries = Array.isArray(treeData?.tree) ? treeData.tree : [];
  const subPrefix = parsed.subPath ? `${parsed.subPath.replace(/\/+$/, '')}/` : '';

  const candidates = rawEntries
    .filter((entry) => {
      if (entry?.type !== 'blob' || typeof entry?.path !== 'string') return false;
      if (subPrefix && !entry.path.startsWith(subPrefix)) return false;
      if (shouldSkipPath(entry.path)) return false;
      const size = Number(entry.size) || 0;
      if (size <= 0 || size > MAX_SINGLE_FILE_BYTES) return false;
      return true;
    })
    .sort((a, b) => {
      const pA = CODE_EXTENSION_PRIORITY.get(getExtension(a.path)) ?? 9;
      const pB = CODE_EXTENSION_PRIORITY.get(getExtension(b.path)) ?? 9;
      if (pA !== pB) return pA - pB;
      const depthA = a.path.split('/').length;
      const depthB = b.path.split('/').length;
      if (depthA !== depthB) return depthA - depthB;
      return (Number(b.size) || 0) - (Number(a.size) || 0);
    });

  if (candidates.length === 0) {
    throw new GitHubConnectorError(
      `No readable source files found in ${repoFull} (skipped lockfiles, node_modules, dist, and binaries).`,
      422
    );
  }

  const chunks = [];
  const fetchedFiles = [];
  let totalBytes = 0;

  for (const entry of candidates) {
    if (fetchedFiles.length >= MAX_REPO_FILES || totalBytes >= MAX_COMBINED_BYTES) break;
    const encodedPath = encodeRepoPath(entry.path);
    const data = await githubFetchJson(
      `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`,
      baseUrl,
      via
    );

    if (Array.isArray(data) || data?.type !== 'file' || typeof data?.content !== 'string') {
      continue;
    }

    const decoded = decodeBase64Content(data.content);
    if (!decoded.trim() || decoded.includes('\0')) continue;

    const section = `// --- File: ${entry.path} ---\n${decoded.trim()}\n`;
    const remaining = MAX_COMBINED_BYTES - totalBytes;
    if (remaining <= 0) break;

    const trimmedSection = truncateToBytes(section, remaining);
    chunks.push(trimmedSection);
    totalBytes += Buffer.byteLength(trimmedSection, 'utf8');
    fetchedFiles.push(entry.path);
  }

  if (fetchedFiles.length === 0) {
    throw new GitHubConnectorError(
      `Could not extract text source code from ${repoFull}. Try linking directly to a specific /blob/ file.`,
      422
    );
  }

  return {
    code: truncateToBytes(chunks.join('\n'), MAX_COMBINED_BYTES),
    repoMeta: {
      repo: repoFull,
      files: fetchedFiles,
      via,
    },
  };
}
