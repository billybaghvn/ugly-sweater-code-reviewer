# Ugly Sweater Code Reviewer

Built for **Fly.io Hack-mas 2026** (targeting the **Ugliest Sweater** prize).

Paste messy code — or click one of 3 zero-friction Spaghetti Code presets — and watch an exhausted Santa Claus roast your code smells and dynamically knit them row-by-row into a custom hideous Christmas sweater on an HTML5 `<canvas>`.

## Features

- **Zero-Friction Presets:** 3 hilarious presets (*Pyramid of Doom*, *The God Function*, *TS "Any"pocalypse*) load and knit in one click.
- **Deterministic Code-to-Knit Engine:** Maps `nesting_depth`, `long_functions`, `missing_comments`, and `magic_numbers` to garish color clash palettes, crooked Christmas tree tilt, dropped stitches with dangling yarn, mismatched sleeve stripes, and animated blinking LED bulbs.
- **1.5s Row-by-Row Knitting Animation:** Real V-shaped knit stitches appear top-to-bottom with sweeping wooden knitting needles, followed by live blinking LED halos.
- **OpenAI-Compatible LLM + Bulletproof Heuristic Fallback:** Driven by `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL` (OmniRoute, Google AI Studio, OpenRouter). Automatically falls back to the built-in heuristic analyzer + Santa roast bank if no key is configured or the LLM times out.
- **PNG Export & Re-roll Roast:** Download a framed high-resolution PNG of your sweater or re-roll Santa's roast on the spot.
- **Custom Asset Hooks:** Drop AI-generated knit textures and Santa/reindeer stickers into `public/assets/` and flip `"enabled": true` in `public/assets/manifest.json`.

## Quick Start (Local Development)

```bash
npm install
cp .env.example .env
npm run dev
```

- Frontend dev server: `http://localhost:5173` (proxies `/api` to `:8080`)
- Backend API server: `http://localhost:8080`

## Production Build & Run

```bash
npm run build
npm start
```

Open `http://localhost:8080`.

## LLM Configuration

Set these environment variables locally in `.env` or on Fly.io via `fly secrets set`:

```bash
# OmniRoute (local)
LLM_BASE_URL=http://localhost:20128/v1
LLM_API_KEY=your-key
LLM_MODEL=gpt-4o-mini

# Google AI Studio (OpenAI-compatible)
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
LLM_API_KEY=your-google-ai-studio-key
LLM_MODEL=gemini-2.0-flash

# OpenRouter
LLM_BASE_URL=https://openrouter.ai/api/v1
LLM_API_KEY=your-openrouter-key
LLM_MODEL=google/gemini-2.0-flash-001
```

If `LLM_API_KEY` is omitted, the app runs seamlessly using the built-in multi-language heuristic analyzer and curated Santa roast bank.

## Deploy to Fly.io

```bash
fly launch --no-deploy
# Optional: attach an LLM key
fly secrets set LLM_BASE_URL="https://openrouter.ai/api/v1" LLM_API_KEY="..." LLM_MODEL="google/gemini-2.0-flash-001"
fly deploy
```
