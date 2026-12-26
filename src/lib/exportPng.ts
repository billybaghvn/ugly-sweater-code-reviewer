import { SWEATER_BASE_SRC } from '../config/stickers.ts';
import type { PlacedSticker } from './roast.ts';
import { SWEATER_FALLBACK_SVG_STRING } from '../components/SweaterBaseFallback.jsx';
import { buildStickerFallbackSvgString } from '../components/StickerBadge.jsx';
import { LED_BULBS, LED_WIRES } from '../components/TackyLedLights.jsx';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        reject(new Error(`Zero-size image: ${src}`));
        return;
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function loadImageOrFallback(src: string, fallbackSvg: string): Promise<HTMLImageElement> {
  try {
    return await loadImage(src);
  } catch {
    return await loadImage(svgToDataUrl(fallbackSvg));
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      if (lines.length === maxLines) {
        let last = lines[maxLines - 1];
        while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1).trimEnd();
        }
        lines[maxLines - 1] = `${last}…`;
        return lines;
      }
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface ExportSweaterOptions {
  stickers: PlacedSticker[];
  verdict: string;
  uglinessScore?: number;
  uglinessLabel?: string;
  sweaterFilter?: string;
}

/**
 * Renders the decorated sweater composite onto an offscreen canvas and returns
 * the exact PNG Blob so the UI can preview, copy, or download it without double rendering.
 */
export async function renderSweaterPngBlob(options: ExportSweaterOptions): Promise<Blob> {
  const { stickers, verdict, uglinessScore, uglinessLabel, sweaterFilter } = options;
  const width = 1200;
  const stageSize = 860;
  const stageX = (width - stageSize) / 2;
  const stageY = 64;

  // Ensure web fonts (Inter) are loaded before measuring/drawing text
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading throws
    }
  }

  // Load base sweater and all stickers in parallel
  const [baseImg, stickerImgs] = await Promise.all([
    loadImageOrFallback(SWEATER_BASE_SRC, SWEATER_FALLBACK_SVG_STRING),
    Promise.all(
      stickers.map((placed) =>
        loadImageOrFallback(
          placed.sticker.src,
          buildStickerFallbackSvgString(placed.sticker)
        )
      )
    ),
  ]);

  // Measure wrapped verdict lines up front so canvas height expands dynamically
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) {
    throw new Error('Could not initialize canvas 2D context.');
  }
  measureCtx.font = 'italic 500 32px Inter, system-ui, -apple-system, sans-serif';
  const verdictLines = verdict ? wrapText(measureCtx, `“${verdict}”`, 940, 4) : [];
  const verdictBlockHeight = verdictLines.length > 0 ? 58 + verdictLines.length * 42 + 44 : 32;
  const careLabelHeight = 52;
  const height = Math.max(1080, stageY + stageSize + verdictBlockHeight + careLabelHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas 2D context.');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Warm dark canvas backdrop
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, width, height);

  // Subtle radial spotlight behind the frame
  const glow = ctx.createRadialGradient(
    width / 2,
    stageY + stageSize * 0.48,
    80,
    width / 2,
    stageY + stageSize * 0.48,
    520
  );
  glow.addColorStop(0, 'rgba(212, 163, 89, 0.14)');
  glow.addColorStop(1, 'rgba(24, 20, 18, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Display frame card
  drawRoundedRect(ctx, stageX, stageY, stageSize, stageSize, 40);
  ctx.fillStyle = '#211C19';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(245, 239, 230, 0.08)';
  ctx.stroke();

  // Base sweater image (PNG or illustrated SVG fallback) with synced knit color filter
  const pad = 44;
  const drawBox = stageSize - pad * 2;
  const bwSrc = baseImg.naturalWidth || baseImg.width;
  const bhSrc = baseImg.naturalHeight || baseImg.height;
  const ratio = Math.min(drawBox / bwSrc, drawBox / bhSrc);
  const bw = bwSrc * ratio;
  const bh = bhSrc * ratio;
  ctx.save();
  ctx.filter = sweaterFilter && sweaterFilter !== 'none' ? sweaterFilter : 'none';
  ctx.drawImage(baseImg, stageX + (stageSize - bw) / 2, stageY + (stageSize - bh) / 2, bw, bh);
  ctx.filter = 'none';
  ctx.restore();

  // Auto-on tacky LED fairy lights for 80%+ ugliness scores (rendered behind stickers)
  if (typeof uglinessScore === 'number' && uglinessScore >= 80) {
    const unit = drawBox / 100;
    const ox = stageX + pad;
    const oy = stageY + pad;

    ctx.save();
    for (const wire of LED_WIRES) {
      ctx.beginPath();
      ctx.moveTo(ox + wire.x0 * unit, oy + wire.y0 * unit);
      ctx.quadraticCurveTo(
        ox + wire.cx * unit,
        oy + wire.cy * unit,
        ox + wire.x1 * unit,
        oy + wire.y1 * unit
      );
      ctx.strokeStyle = '#1C1917';
      ctx.globalAlpha = wire.opacity;
      ctx.lineWidth = wire.strokeWidth * unit;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const bulb of LED_BULBS) {
      const bx = ox + bulb.x * unit;
      const by = oy + bulb.y * unit;

      // Soft radial glow halo
      const halo = ctx.createRadialGradient(bx, by, unit * 0.4, bx, by, unit * 3.6);
      halo.addColorStop(0, `${bulb.color}AA`);
      halo.addColorStop(0.45, `${bulb.color}44`);
      halo.addColorStop(1, `${bulb.color}00`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by, unit * 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Socket cap
      ctx.fillStyle = '#292524';
      drawRoundedRect(
        ctx,
        bx - 0.55 * unit,
        by - 1.35 * unit,
        1.1 * unit,
        0.95 * unit,
        0.25 * unit
      );
      ctx.fill();

      // Glowing bulb
      ctx.save();
      ctx.shadowColor = bulb.color;
      ctx.shadowBlur = unit * 2.2;
      ctx.fillStyle = bulb.color;
      ctx.beginPath();
      ctx.ellipse(bx, by, 1.05 * unit, 1.35 * unit, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Tiny specular highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(bx - 0.3 * unit, by - 0.45 * unit, 0.28 * unit, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Stickers placed strictly inside torso zones with proportional jitter & object-contain scaling
  ctx.filter = 'none';
  const baseStickerSize = drawBox * 0.145;
  const jitterScale = drawBox / 442;
  stickers.forEach((placed, idx) => {
    const img = stickerImgs[idx];
    const boxSize = baseStickerSize * placed.scale;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const fitRatio = Math.min(boxSize / iw, boxSize / ih);
    const dw = iw * fitRatio;
    const dh = ih * fitRatio;

    const cx = stageX + pad + (placed.x / 100) * drawBox + (placed.jitterX ?? 0) * jitterScale;
    const cy = stageY + pad + (placed.y / 100) * drawBox + (placed.jitterY ?? 0) * jitterScale;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((placed.rotation * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  });

  // Subtle Ugliness Score badge in top-right corner of the frame
  if (typeof uglinessScore === 'number' && uglinessLabel) {
    const badgeText = `${uglinessScore}% ${uglinessLabel}`;
    ctx.save();
    ctx.font = '700 20px Inter, system-ui, -apple-system, sans-serif';
    const textW = ctx.measureText(badgeText).width;
    const pillW = textW + 36;
    const pillH = 44;
    const pillX = stageX + stageSize - pillW - 28;
    const pillY = stageY + 28;
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = 'rgba(24, 20, 18, 0.86)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(212, 163, 89, 0.4)';
    ctx.stroke();
    ctx.fillStyle = '#D4A359';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, pillX + pillW / 2, pillY + pillH / 2 + 1);
    ctx.restore();
  }

  // Verdict caption below the frame
  if (verdictLines.length > 0) {
    ctx.fillStyle = '#F5EFE6';
    ctx.font = 'italic 500 32px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    let y = stageY + stageSize + 72;
    for (const line of verdictLines) {
      ctx.fillText(line, width / 2, y);
      y += 42;
    }

    ctx.fillStyle = 'rgba(245, 239, 230, 0.42)';
    ctx.font = '500 18px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText('— Exhausted Santa · Ugly Sweater Code Reviewer', width / 2, y + 6);
  }

  // Tiny woven care-label footer at the bottom of the PNG
  ctx.save();
  ctx.font = '600 13px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
  const careText = '100% Synthetic Spaghetti · North Pole CI/CD';
  const careW = ctx.measureText(careText).width + 32;
  const careH = 28;
  const careX = (width - careW) / 2;
  const careY = height - careH - 22;
  drawRoundedRect(ctx, careX, careY, careW, careH, 6);
  ctx.fillStyle = 'rgba(245, 239, 230, 0.04)';
  ctx.fill();
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(245, 239, 230, 0.14)';
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(245, 239, 230, 0.34)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(careText, width / 2, careY + careH / 2 + 0.5);
  ctx.restore();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Failed to encode PNG blob.'));
        }
      },
      'image/png'
    );
  });

  return blob;
}

export function downloadPngBlob(blob: Blob, filename = 'ugly-sweater-review.png'): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadSweaterPng(options: ExportSweaterOptions): Promise<void> {
  const blob = await renderSweaterPngBlob(options);
  downloadPngBlob(blob);
}
