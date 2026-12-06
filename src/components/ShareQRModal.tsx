import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, MessageCircle, QrCode, X } from 'lucide-react';
import { generateQrMatrix } from '../engine/qrGenerator';

interface ShareQRModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareQRModal: React.FC<ShareQRModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://prcutpro.app';
    return window.location.origin;
  }, []);

  const matrix = useMemo(() => generateQrMatrix(shareUrl), [shareUrl]);

  useEffect(() => {
    if (!isOpen || !qrCanvasRef.current) return;
    const canvas = qrCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const quiet = 3;
    const modules = matrix.length + quiet * 2;
    const scale = Math.max(4, Math.floor(220 / modules));
    const size = modules * scale;
    canvas.width = size;
    canvas.height = size;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#09090B';
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
  }, [isOpen, matrix]);

  if (!isOpen) return null;

  const whatsappText = encodeURIComponent(
    `PR Cut Pro — Ultra-fast Reels & Video Editor Studio (No Watermark, Banjara Special Templates): ${shareUrl}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappText}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#16161A] p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-cyan-400" />
            <h3 className="font-display text-base font-semibold text-white">Share PR Cut Pro</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl bg-[#0F0F0F] border border-white/[0.06] p-4">
          <div className="p-2.5 rounded-xl bg-white shadow-inner">
            <canvas ref={qrCanvasRef} className="w-[180px] h-[180px] block" />
          </div>
          <p className="text-[11px] text-zinc-400 text-center">
            Scan with any phone camera to open PR Cut Pro & install as an app.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-[#0F0F0F] border border-white/[0.08] px-3 py-2">
          <span className="flex-1 min-w-0 truncate font-mono-tabular text-xs text-zinc-300">
            {shareUrl}
          </span>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="flex items-center gap-1 rounded-md bg-[#1E1E24] hover:bg-[#272732] px-2.5 py-1 text-[11px] font-semibold text-cyan-300 shrink-0 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Share on WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
