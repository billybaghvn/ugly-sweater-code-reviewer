import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import {
  SECRET_STICKER,
  SECRET_SWEATER_COLOR,
  STICKERS,
  SWEATER_BASE_SRC,
  SWEATER_COLORS,
} from './config/stickers.ts';
import {
  analyzeCode,
  attachSecretSticker,
  createSecretPlacedSticker,
  hasSecretTriggerKeyword,
  SAMPLE_PRESETS,
} from './lib/roast.ts';
import { renderSweaterPngBlob } from './lib/exportPng.ts';
import {
  isSoundEnabled,
  playColorSwitch,
  playDecorateSequence,
  playHideousCrash,
  playNiceListSparkle,
  playPresetSelect,
  playSecretUnlockFanfare,
  playStickerClick,
  playStickerHover,
  playStickerPeel,
  playStickerStick,
  setSoundEnabled,
  unlockAudio,
} from './lib/sound.ts';
import { SweaterBaseFallback } from './components/SweaterBaseFallback.jsx';
import { StickerBadge } from './components/StickerBadge.jsx';
import { ExportPreviewModal } from './components/ExportPreviewModal.jsx';
import { TackyLedLights } from './components/TackyLedLights.jsx';

const BONUS_QUIPS = [
  'Stop poking it — the stitch is barely holding.',
  'Clicking harder will not refactor your code.',
  'Santa saw that. Moving you down two spots on the list.',
  'Easy! That sticker is load-bearing spaghetti.',
];

export default function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [isDecorating, setIsDecorating] = useState(false);
  const [roastError, setRoastError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [baseFailed, setBaseFailed] = useState(false);
  const [dropKey, setDropKey] = useState(0);
  const [shudderKey, setShudderKey] = useState(0);
  const [activeStickerId, setActiveStickerId] = useState(null);
  const [boingCounts, setBoingCounts] = useState({});
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [selectedColorId, setSelectedColorId] = useState(SWEATER_COLORS[0].id);
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [previewSecretSticker, setPreviewSecretSticker] = useState(null);
  const [secretHintOpen, setSecretHintOpen] = useState(false);
  const [exportBlob, setExportBlob] = useState(null);
  const [draggingStickerId, setDraggingStickerId] = useState(null);
  const presetMenuRef = useRef(null);
  const sweaterStageRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef({ id: null, timer: null });
  const secretClicksRef = useRef({ count: 0, timer: null });

  const availableColors = secretUnlocked
    ? [...SWEATER_COLORS, SECRET_SWEATER_COLOR]
    : SWEATER_COLORS;
  const selectedColor =
    availableColors.find((c) => c.id === selectedColorId) ?? SWEATER_COLORS[0];

  // Silently preload sticker PNGs & base sweater on mount so stickers pop in crisply
  useEffect(() => {
    const sources = [SWEATER_BASE_SRC, SECRET_STICKER.src, ...STICKERS.map((s) => s.src)];
    sources.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (secretClicksRef.current.timer) {
        clearTimeout(secretClicksRef.current.timer);
      }
      if (suppressClickRef.current.timer) {
        clearTimeout(suppressClickRef.current.timer);
      }
    };
  }, []);

  const handleCloseExportModal = useCallback(() => {
    setExportBlob(null);
  }, []);

  useEffect(() => {
    if (!presetMenuOpen) return;
    const handlePointerDown = (event) => {
      if (presetMenuRef.current && !presetMenuRef.current.contains(event.target)) {
        setPresetMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setPresetMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [presetMenuOpen]);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const triggerSecretUnlock = () => {
    setSecretUnlocked(true);
    setSecretHintOpen(false);
    setSelectedColorId(SECRET_SWEATER_COLOR.id);
    if (result) {
      setResult((prev) =>
        prev ? { ...prev, stickers: attachSecretSticker(prev.stickers) } : prev
      );
    } else {
      setPreviewSecretSticker((prev) => prev ?? createSecretPlacedSticker([]));
    }
    playSecretUnlockFanfare();
  };

  const handleLockedSwatchClick = (event) => {
    event.stopPropagation();
    unlockAudio();
    const state = secretClicksRef.current;
    if (state.timer) clearTimeout(state.timer);

    state.count += 1;
    if (state.count >= 5) {
      state.count = 0;
      state.timer = null;
      triggerSecretUnlock();
      return;
    }

    state.timer = setTimeout(() => {
      state.count = 0;
      state.timer = null;
    }, 2500);
  };

  const runDecorate = async (sourceCode) => {
    if (isDecorating) return;

    unlockAudio();
    setIsDecorating(true);
    setRoastError('');
    setSaveError('');
    setActiveStickerId(null);
    setBoingCounts({});
    try {
      const next = await analyzeCode(sourceCode);
      if (next.isDemo) {
        setInput(next.usedSnippet);
      }

      const keywordMatched =
        hasSecretTriggerKeyword(sourceCode) || hasSecretTriggerKeyword(next.usedSnippet);
      const newlyUnlockedByKeyword = keywordMatched && !secretUnlocked;
      const shouldIncludeSecret = secretUnlocked || keywordMatched;
      const finalResult = shouldIncludeSecret
        ? { ...next, stickers: attachSecretSticker(next.stickers) }
        : next;

      if (newlyUnlockedByKeyword) {
        setSecretUnlocked(true);
        setSecretHintOpen(false);
        setSelectedColorId(SECRET_SWEATER_COLOR.id);
        setPreviewSecretSticker(null);
      }

      setResult(finalResult);
      setDropKey((k) => k + 1);

      if (newlyUnlockedByKeyword) {
        playSecretUnlockFanfare();
      } else {
        playDecorateSequence(finalResult.stickers.map((s) => s.delayMs));
        if (finalResult.uglinessScore >= 85) {
          setShudderKey((k) => k + 1);
          playHideousCrash(240);
        } else if (finalResult.uglinessLabel === 'NICE LIST') {
          playNiceListSparkle(160);
        }
      }
    } catch (err) {
      setRoastError(
        err instanceof Error ? err.message : 'Something went wrong while roasting that snippet.'
      );
    } finally {
      setIsDecorating(false);
    }
  };

  const handleDecorate = async (event) => {
    event?.preventDefault();
    await runDecorate(input);
  };

  const handleReroll = async () => {
    await runDecorate(input.trim() ? input : result?.usedSnippet ?? '');
  };

  const handleSelectPreset = (preset) => {
    unlockAudio();
    setInput(preset.code);
    setPresetMenuOpen(false);
    playPresetSelect();
  };

  const handleSelectColor = (event, colorId) => {
    event.stopPropagation();
    unlockAudio();
    setSelectedColorId(colorId);
    playColorSwitch();
  };

  const handleStickerHover = (item) => {
    if (draggingStickerId) return;
    setActiveStickerId(item.id);
    playStickerHover();
  };

  const handleStickerLeave = (item) => {
    if (draggingStickerId) return;
    setActiveStickerId((cur) => (cur === item.id ? null : cur));
  };

  const clearSuppressClick = () => {
    if (suppressClickRef.current.timer) {
      clearTimeout(suppressClickRef.current.timer);
      suppressClickRef.current.timer = null;
    }
    suppressClickRef.current.id = null;
  };

  const handleStickerClick = (event, item) => {
    event.stopPropagation();
    if (suppressClickRef.current.id === item.id) {
      clearSuppressClick();
      return;
    }
    unlockAudio();
    setActiveStickerId(item.id);
    setBoingCounts((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }));
    playStickerClick(item.sticker.id);
  };

  const handleStickerPointerDown = (event, item) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (dragRef.current && dragRef.current.pointerId !== event.pointerId) return;
    event.stopPropagation();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore capture errors on unsupported/synthetic pointers
    }
    dragRef.current = {
      id: item.id,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: item.x,
      startY: item.y,
      startedDragging: false,
    };
  };

  const handleStickerPointerMove = (event, item) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== item.id || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startClientX;
    const dy = event.clientY - drag.startClientY;

    if (!drag.startedDragging) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.startedDragging = true;
      setDraggingStickerId(item.id);
      setActiveStickerId(null);
      unlockAudio();
      playStickerPeel();
    }

    const rect = sweaterStageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
    const nextX = Number(clamp(drag.startX + (dx / rect.width) * 100, 30, 70).toFixed(2));
    const nextY = Number(clamp(drag.startY + (dy / rect.height) * 100, 33, 74).toFixed(2));

    if (result) {
      setResult((prev) =>
        prev
          ? {
              ...prev,
              stickers: prev.stickers.map((s) =>
                s.id === item.id ? { ...s, x: nextX, y: nextY, jitterX: 0, jitterY: 0 } : s
              ),
            }
          : prev
      );
    } else if (previewSecretSticker?.id === item.id) {
      setPreviewSecretSticker((prev) =>
        prev ? { ...prev, x: nextX, y: nextY, jitterX: 0, jitterY: 0 } : prev
      );
    }
  };

  const finishStickerDrag = (event, item, { cancelled = false } = {}) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== item.id || drag.pointerId !== event.pointerId) return;

    // Clear dragRef before releasePointerCapture to avoid re-entrant onLostPointerCapture
    dragRef.current = null;
    setDraggingStickerId(null);

    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore release errors if capture was already lost
    }

    if (!cancelled && drag.startedDragging) {
      clearSuppressClick();
      suppressClickRef.current.id = item.id;
      suppressClickRef.current.timer = setTimeout(() => {
        suppressClickRef.current.id = null;
        suppressClickRef.current.timer = null;
      }, 0);
      playStickerStick();
    }
  };

  const handleSavePng = async () => {
    if (!result || isSaving) return;
    setIsSaving(true);
    setSaveError('');
    try {
      const blob = await renderSweaterPngBlob({
        stickers: result.stickers,
        verdict: result.verdict,
        uglinessScore: result.uglinessScore,
        uglinessLabel: result.uglinessLabel,
        sweaterFilter: selectedColor.filter,
      });
      setExportBlob(blob);
    } catch (err) {
      console.error('[Export] Failed to save PNG:', err);
      setSaveError('Could not export PNG. Try again or switch browser.');
    } finally {
      setIsSaving(false);
    }
  };

  const renderedStickers = result?.stickers ?? (previewSecretSticker ? [previewSecretSticker] : []);
  const activeSticker =
    renderedStickers.find((item) => item.id === activeStickerId) ?? null;
  const activeClickCount = activeSticker ? boingCounts[activeSticker.id] ?? 0 : 0;
  const showBonusQuip = activeClickCount >= 3;
  const bonusQuip = showBonusQuip
    ? BONUS_QUIPS[(activeClickCount - 3) % BONUS_QUIPS.length]
    : '';

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center bg-[#181412] px-4 py-8 text-[#F5EFE6] sm:px-6 md:px-10 md:py-6">
      {/* Unobtrusive Sound On / Mute toggle in top-right corner */}
      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
        title={soundOn ? 'Sound on' : 'Sound muted'}
        className="fixed top-4 right-4 z-50 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F5EFE6]/10 bg-[#221C19]/85 text-[#F5EFE6]/60 backdrop-blur-sm transition hover:border-[#D4A359]/45 hover:text-[#D4A359] active:scale-95"
      >
        {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>

      {/* Airy 2-column split on desktop, stacked on mobile */}
      <div className="flex w-full max-w-5xl flex-col items-center gap-8 md:flex-row md:items-center md:justify-between md:gap-10">
        {/* Left Column (~42%): Title + taller monospace editor + Load sample + primary CTA */}
        <section className="flex w-full flex-col md:w-[42%]">
          <h1 className="mb-1 text-xs font-medium tracking-[0.2em] text-[#F5EFE6]/45 uppercase">
            Ugly Sweater Code Reviewer
          </h1>
          <p className="mb-5 text-sm leading-relaxed text-[#F5EFE6]/55">
            Paste a questionable snippet and Santa will slap every code smell straight onto your sweater.
          </p>

          <form onSubmit={handleDecorate} className="flex flex-col gap-3">
            <div className="flex flex-col rounded-2xl border border-[#F5EFE6]/10 bg-[#221C19] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.8)] transition focus-within:border-[#D4A359]/55 focus-within:bg-[#261F1B]">
              <div className="flex items-center justify-between border-b border-[#F5EFE6]/8 px-3.5 py-2">
                <label
                  htmlFor="code-snippet"
                  className="text-[10px] font-semibold tracking-[0.14em] text-[#F5EFE6]/40 uppercase"
                >
                  Code Snippet
                </label>
                <div ref={presetMenuRef} className="relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={presetMenuOpen}
                    onClick={() => setPresetMenuOpen((open) => !open)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[#D4A359]/90 transition hover:bg-[#D4A359]/10 hover:text-[#E0B36D]"
                  >
                    <span>Load sample</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-150 ${presetMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {presetMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Sample code presets"
                      className="animate-caption-rise absolute top-full right-0 z-40 mt-1.5 w-[min(18rem,calc(100vw-3rem))] overflow-hidden rounded-xl border border-[#F5EFE6]/12 bg-[#1E1916]/98 p-1.5 shadow-[0_18px_44px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md"
                    >
                      {SAMPLE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectPreset(preset)}
                          className="flex w-full cursor-pointer flex-col items-start rounded-lg px-2.5 py-2 text-left transition hover:bg-[#D4A359]/12 focus-visible:bg-[#D4A359]/12 focus-visible:outline-none"
                        >
                          <span className="text-[11.5px] font-medium text-[#F5EFE6]">
                            {preset.title}
                          </span>
                          <span className="mt-0.5 text-[10px] leading-snug text-[#F5EFE6]/45">
                            {preset.subtitle}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <textarea
                id="code-snippet"
                rows={10}
                spellCheck={false}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste code or a https://github.com/owner/repo URL — or leave blank for a surprise roast…"
                className="code-scrollbar min-h-[220px] w-full resize-none bg-transparent px-4 py-3 font-mono text-xs leading-relaxed text-[#F5EFE6] placeholder:font-sans placeholder:text-xs placeholder:text-[#F5EFE6]/32 focus:outline-none md:h-[min(46vh,320px)] md:text-[12.5px]"
              />
            </div>

            <button
              type="submit"
              disabled={isDecorating}
              className="h-12 w-full cursor-pointer rounded-xl bg-[#D4A359] px-5 text-sm font-semibold text-[#181412] shadow-[0_12px_28px_-10px_rgba(212,163,89,0.65)] transition hover:bg-[#E0B36D] active:scale-[0.985] disabled:cursor-wait disabled:opacity-70"
            >
              {isDecorating ? 'Decorating…' : 'Decorate My Sweater'}
            </button>
            {roastError && (
              <p role="alert" className="text-center text-xs leading-snug text-[#E07A5F]">
                {roastError}
              </p>
            )}
          </form>
        </section>

        {/* Right Column (~58%): Hero Sweater frame + Score badge + Santa's roast + Save PNG */}
        <section className="flex w-full flex-col items-center md:w-[58%]">
          <div
            className="sweater-stage relative aspect-square w-full max-w-[min(90vw,54vh,440px)] overflow-visible rounded-[1.75rem] p-4 sm:p-6 md:max-w-[min(100%,62vh,490px)]"
            onClick={() => setActiveStickerId(null)}
          >
            {/* Compact Ugliness Score badge tucked in top-right corner */}
            {result && (
              <div
                key={`score-${dropKey}`}
                className="animate-caption-rise pointer-events-none absolute top-3.5 right-3.5 z-20 rounded-full border border-[#D4A359]/40 bg-[#181412]/88 px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-[#D4A359] uppercase shadow-[0_6px_16px_rgba(0,0,0,0.45)] backdrop-blur-sm"
              >
                {result.uglinessScore}% {result.uglinessLabel}
              </div>
            )}

            {/* Minimal Sweater Color Swatches tucked inside bottom-left corner */}
            <div
              role="group"
              aria-label="Sweater color"
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-3.5 left-3.5 z-20 flex items-center gap-1.5 rounded-full border border-[#F5EFE6]/10 bg-[#181412]/80 px-2 py-1.5 shadow-[0_6px_16px_rgba(0,0,0,0.45)] backdrop-blur-sm"
            >
              {SWEATER_COLORS.map((color) => {
                const isSelected = color.id === selectedColor.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={(e) => handleSelectColor(e, color.id)}
                    aria-label={color.label}
                    aria-pressed={isSelected}
                    title={color.label}
                    style={{ backgroundColor: color.swatch }}
                    className={`h-4 w-4 cursor-pointer rounded-full border transition-transform duration-150 hover:scale-115 focus-visible:outline-none ${
                      isSelected
                        ? 'scale-110 border-[#F5EFE6] ring-2 ring-[#D4A359]/85 ring-offset-1 ring-offset-[#181412]'
                        : 'border-[#F5EFE6]/25 opacity-80 hover:opacity-100'
                    }`}
                  />
                );
              })}

              {secretUnlocked ? (
                <button
                  type="button"
                  onClick={(e) => handleSelectColor(e, SECRET_SWEATER_COLOR.id)}
                  aria-label={SECRET_SWEATER_COLOR.label}
                  aria-pressed={selectedColor.id === SECRET_SWEATER_COLOR.id}
                  title={SECRET_SWEATER_COLOR.label}
                  style={{
                    background:
                      'radial-gradient(circle at 30% 30%, #F0ABFC 0%, #C026D3 55%, #7E22CE 100%)',
                    boxShadow: '0 0 10px rgba(217, 70, 239, 0.75)',
                  }}
                  className={`h-4 w-4 cursor-pointer rounded-full border transition-transform duration-150 hover:scale-115 focus-visible:outline-none ${
                    selectedColor.id === SECRET_SWEATER_COLOR.id
                      ? 'scale-110 border-[#F5EFE6] ring-2 ring-[#D4A359]/85 ring-offset-1 ring-offset-[#181412]'
                      : 'border-[#F5EFE6]/45 opacity-90 hover:opacity-100'
                  }`}
                />
              ) : (
                <div className="relative flex items-center">
                  <button
                    type="button"
                    onClick={handleLockedSwatchClick}
                    onMouseEnter={() => setSecretHintOpen(true)}
                    onMouseLeave={() => setSecretHintOpen(false)}
                    onFocus={() => setSecretHintOpen(true)}
                    onBlur={() => setSecretHintOpen(false)}
                    aria-label="Locked secret swatch — hint: include 'hackmas' or 'sprite' in your code, or click 5 times"
                    className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border border-dashed border-[#F5EFE6]/40 bg-[#221C19]/80 text-[10px] leading-none font-bold text-[#F5EFE6]/55 transition hover:scale-115 hover:border-[#D4A359]/75 hover:text-[#D4A359] focus-visible:border-[#D4A359] focus-visible:text-[#D4A359] focus-visible:outline-none"
                  >
                    ?
                  </button>
                  {secretHintOpen && (
                    <div
                      role="tooltip"
                      className="animate-tooltip-in pointer-events-none absolute -top-2.5 left-1/2 z-40 w-max max-w-[215px] rounded-xl border border-[#D4A359]/40 bg-[#181412]/95 px-2.5 py-1.5 text-center text-[10.5px] leading-snug font-medium text-[#F5EFE6] shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-sm"
                    >
                      Secret swatch locked — hint: include &apos;hackmas&apos; or &apos;sprite&apos; in your code (or click me 5×)
                      <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-r border-b border-[#D4A359]/40 bg-[#181412]/95" />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div
              ref={sweaterStageRef}
              key={result && result.uglinessScore >= 85 ? `shudder-${shudderKey}` : 'steady'}
              className={`relative h-full w-full ${result && result.uglinessScore >= 85 ? 'animate-sweater-shudder' : ''}`}
            >
              {!baseFailed ? (
                <img
                  src={SWEATER_BASE_SRC}
                  alt="Base holiday sweater"
                  draggable={false}
                  onError={() => setBaseFailed(true)}
                  style={{ filter: selectedColor.filter }}
                  className="pointer-events-none h-full w-full select-none object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.45)] transition-[filter] duration-200"
                />
              ) : (
                <SweaterBaseFallback
                  style={{ filter: selectedColor.filter }}
                  className="pointer-events-none h-full w-full select-none drop-shadow-[0_18px_32px_rgba(0,0,0,0.45)] transition-[filter] duration-200"
                />
              )}

              {/* Auto-on tacky blinking LED lights for 80%+ ugliness scores */}
              {result && result.uglinessScore >= 80 && <TackyLedLights />}

              {/* Zone-based 2-layer Sticker Overlay (mount animation decoupled from hover) */}
              {renderedStickers.map((item) => {
                const isActive = item.id === activeStickerId;
                const isDragging = item.id === draggingStickerId;
                const boingCount = boingCounts[item.id] ?? 0;

                return (
                  /* Layer 1 — Outer position wrapper: coords, static rotation, one-time mount animation */
                  <div
                    key={`${dropKey}-${item.id}`}
                    style={{
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      width: `${14.5 * item.scale}%`,
                      height: `${14.5 * item.scale}%`,
                      animationDelay: `${item.delayMs}ms`,
                      '--sticker-rot': `${item.rotation}deg`,
                      '--sticker-jx': `${item.jitterX}px`,
                      '--sticker-jy': `${item.jitterY}px`,
                      zIndex: isDragging ? 40 : isActive ? 30 : 10,
                    }}
                    className="animate-sticker-mount pointer-events-none absolute"
                  >
                    {/* Layer 2 — Inner interactive button: always opacity-100, drag & click handle */}
                    <button
                      type="button"
                      onPointerDown={(e) => handleStickerPointerDown(e, item)}
                      onPointerMove={(e) => handleStickerPointerMove(e, item)}
                      onPointerUp={(e) => finishStickerDrag(e, item)}
                      onPointerCancel={(e) => finishStickerDrag(e, item, { cancelled: true })}
                      onLostPointerCapture={(e) => finishStickerDrag(e, item, { cancelled: true })}
                      onMouseEnter={() => handleStickerHover(item)}
                      onMouseLeave={() => handleStickerLeave(item)}
                      onFocus={() => {
                        if (!draggingStickerId) setActiveStickerId(item.id);
                      }}
                      onBlur={() => handleStickerLeave(item)}
                      onClick={(e) => handleStickerClick(e, item)}
                      aria-label={`${item.sticker.label}: ${item.reason}`}
                      className={`pointer-events-auto block h-full w-full touch-none appearance-none border-0 bg-transparent p-0 opacity-100 transition-transform duration-150 ease-out focus-visible:outline-none ${
                        isDragging
                          ? 'scale-110 cursor-grabbing drop-shadow-[0_14px_22px_rgba(0,0,0,0.68)]'
                          : 'cursor-grab hover:scale-110 active:scale-95'
                      }`}
                    >
                      <span
                        className={`block h-full w-full ${
                          boingCount > 0
                            ? boingCount % 2 === 1
                              ? 'animate-sticker-boing-a'
                              : 'animate-sticker-boing-b'
                            : ''
                        }`}
                      >
                        <StickerBadge sticker={item.sticker} />
                      </span>
                    </button>
                  </div>
                );
              })}

              {/* Upright, pointer-events-none Tooltip clamped safely inside stage edges */}
              {activeSticker && (
                <div
                  style={{
                    left: `clamp(104px, calc(${activeSticker.x}% + ${activeSticker.jitterX}px), calc(100% - 104px))`,
                    top: `max(64px, calc(${activeSticker.y}% + ${activeSticker.jitterY}px - ${7.5 * activeSticker.scale}% - 12px))`,
                  }}
                  role="tooltip"
                  className="animate-tooltip-in pointer-events-none absolute z-40 w-max max-w-[205px] rounded-xl border border-[#D4A359]/40 bg-[#181412]/95 px-3 py-1.5 text-center shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-sm"
                >
                  <p className="text-[11px] leading-snug font-medium text-[#F5EFE6]">
                    {activeSticker.reason}
                  </p>
                  {showBonusQuip && (
                    <p className="mt-1 border-t border-[#D4A359]/20 pt-1 text-[10px] leading-snug text-[#D4A359] italic">
                      {bonusQuip}
                    </p>
                  )}
                  <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-r border-b border-[#D4A359]/40 bg-[#181412]/95" />
                </div>
              )}
            </div>
          </div>

          {/* Santa's Roast Caption right beneath the sweater */}
          <div className="mt-4 flex min-h-[2.75rem] w-full max-w-md flex-col items-center justify-center text-center">
            {result ? (
              <div key={`verdict-${dropKey}`} className="animate-caption-rise flex flex-col items-center gap-1">
                <p className="text-sm leading-snug font-medium text-[#F5EFE6]/92 italic sm:text-[15px]">
                  “{result.verdict}”
                </p>
                {result.repoMeta && (
                  <p
                    title={result.repoMeta.files.join(', ')}
                    className="font-mono text-[10.5px] tracking-wide text-[#D4A359]/75"
                  >
                    {result.repoMeta.repo} · via {result.repoMeta.via}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#F5EFE6]/42 sm:text-sm">
                Hit Decorate My Sweater to see what Santa stitches on.
              </p>
            )}
          </div>

          {/* Subtle Re-roll & Save PNG buttons underneath */}
          <div className="mt-2.5 flex min-h-7 flex-col items-center justify-center gap-1">
            {result && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReroll}
                  disabled={isDecorating}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[#F5EFE6]/50 underline-offset-4 transition hover:bg-[#F5EFE6]/5 hover:text-[#D4A359] hover:underline disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Re-roll
                </button>
                <span aria-hidden="true" className="text-[#F5EFE6]/20">·</span>
                <button
                  type="button"
                  onClick={handleSavePng}
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[#F5EFE6]/50 underline-offset-4 transition hover:bg-[#F5EFE6]/5 hover:text-[#D4A359] hover:underline disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  {isSaving ? 'Saving PNG…' : 'Save PNG'}
                </button>
              </div>
            )}
            {saveError && (
              <p role="alert" className="text-[11px] text-[#E07A5F]">
                {saveError}
              </p>
            )}
          </div>
        </section>
      </div>
      <ExportPreviewModal blob={exportBlob} onClose={handleCloseExportModal} />
    </main>
  );
}
