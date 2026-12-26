import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { downloadPngBlob } from '../lib/exportPng.ts';

function isClipboardImageSupported() {
  return (
    typeof window !== 'undefined' &&
    typeof ClipboardItem !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function'
  );
}

export function ExportPreviewModal({ blob, onClose }) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const copyTimerRef = useRef(null);
  const canCopyImage = isClipboardImageSupported();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!blob) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    setCopied(false);
    setCopyError('');

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  useEffect(() => {
    if (!blob) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [blob, onClose]);

  if (!blob) return null;

  const handleDownload = () => {
    downloadPngBlob(blob);
  };

  const handleCopy = async () => {
    if (!canCopyImage) return;
    setCopyError('');
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch (err) {
      console.error('[Export] Failed to copy image:', err);
      setCopyError('Copy blocked by browser.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sweater PNG export preview"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-caption-rise flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#F5EFE6]/12 bg-[#221C19] shadow-[0_28px_80px_-16px_rgba(0,0,0,0.92)]"
      >
        <div className="flex items-center justify-between border-b border-[#F5EFE6]/8 px-4 py-2.5">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-[#F5EFE6]/65 uppercase">
            Export Preview
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#F5EFE6]/50 transition hover:bg-[#F5EFE6]/8 hover:text-[#F5EFE6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-center bg-[#181412]/90 p-3 sm:p-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Rendered ugly sweater preview"
              className="max-h-[70vh] w-auto rounded-xl border border-[#F5EFE6]/10 object-contain shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#F5EFE6]/8 px-4 py-3">
          {copyError && (
            <span role="alert" className="mr-auto text-[11px] text-[#E07A5F]">
              {copyError}
            </span>
          )}

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#D4A359] px-3.5 text-xs font-semibold text-[#181412] transition hover:bg-[#E0B36D] active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!canCopyImage}
            title={
              canCopyImage
                ? 'Copy rendered PNG to clipboard'
                : 'Clipboard image copy is not supported in this browser'
            }
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#F5EFE6]/14 bg-[#181412]/70 px-3.5 text-xs font-medium text-[#F5EFE6]/85 transition hover:border-[#D4A359]/45 hover:text-[#D4A359] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#D4A359]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Image</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#F5EFE6]/10 px-3 text-xs font-medium text-[#F5EFE6]/60 transition hover:bg-[#F5EFE6]/6 hover:text-[#F5EFE6] active:scale-[0.98]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
