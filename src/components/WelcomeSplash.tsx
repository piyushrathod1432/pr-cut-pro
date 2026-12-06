import React, { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { clearSplashPhoto, getSplashPhoto, saveSplashPhoto } from '../engine/draftsDb';

interface WelcomeSplashProps {
  onComplete: () => void;
}

const DEFAULT_SEVALAL_PORTRAIT = '/src/assets/images/sant_sevalal_portrait_1796484909065.jpg';

export function speakJaiSevalal(fromUserGesture = false): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const ua = (
      navigator as Navigator & {
        userActivation?: { isActive?: boolean; hasBeenActive?: boolean };
      }
    ).userActivation;
    if (!fromUserGesture && ua && !ua.isActive && !ua.hasBeenActive) {
      return;
    }

    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    const utterance = new SpeechSynthesisUtterance('जय सेवालाल');
    utterance.lang = 'hi-IN';
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.onerror = () => {
      // Ignore synthesis playback errors
    };

    const voices = window.speechSynthesis.getVoices();
    const hindiVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('hi-in')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
      null;
    if (hindiVoice) {
      utterance.voice = hindiVoice;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export const WelcomeSplash: React.FC<WelcomeSplashProps> = ({ onComplete }) => {
  const [photoSrc, setPhotoSrc] = useState<string>(DEFAULT_SEVALAL_PORTRAIT);
  const [hasCustomPhoto, setHasCustomPhoto] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [timerPaused, setTimerPaused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    void getSplashPhoto().then((saved) => {
      if (mounted && saved) {
        setPhotoSrc(saved);
        setHasCustomPhoto(true);
        setImgError(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Attempt voice greeting on launch
  useEffect(() => {
    speakJaiSevalal();
    // Some browsers populate voices asynchronously
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const handleVoices = () => speakJaiSevalal();
      window.speechSynthesis.addEventListener?.('voiceschanged', handleVoices, { once: true });
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoices);
      };
    }
  }, []);

  // 3-second auto-enter timer (paused if user opens photo picker)
  useEffect(() => {
    if (timerPaused) return;
    const timer = window.setTimeout(() => {
      if (completedRef.current) return;
      completedRef.current = true;
      setExiting(true);
      window.setTimeout(onComplete, 260);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [timerPaused, onComplete]);

  const handleEnter = () => {
    speakJaiSevalal(true);
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    window.setTimeout(onComplete, 220);
  };

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (dataUrl) {
        setPhotoSrc(dataUrl);
        setHasCustomPhoto(true);
        setImgError(false);
        void saveSplashPhoto(dataUrl);
      }
      setTimerPaused(false);
    };
    reader.onerror = () => {
      setTimerPaused(false);
    };
    reader.readAsDataURL(file);
  };

  const handleResetPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoSrc(DEFAULT_SEVALAL_PORTRAIT);
    setHasCustomPhoto(false);
    setImgError(false);
    void clearSplashPhoto();
  };

  return (
    <div
      onClick={handleEnter}
      role="dialog"
      aria-modal="true"
      aria-label="Sant Sevalal Maharaj Welcome Splash"
      className={`fixed inset-0 z-[100] bg-[#0A0A0A] flex flex-col items-center justify-center p-6 select-none cursor-pointer transition-opacity duration-300 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Warm royal golden radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.18)_0%,rgba(194,65,12,0.08)_35%,rgba(10,10,10,0)_70%)]"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          handlePhotoUpload(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full space-y-6">
        {/* TOP: Clean golden-bordered circular portrait frame with warm halo glow */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-full bg-gradient-to-tr from-amber-500/35 via-yellow-300/25 to-orange-500/35 blur-2xl"
          />

          <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full p-1.5 bg-gradient-to-br from-amber-300 via-yellow-500 to-orange-600 shadow-[0_0_45px_rgba(245,158,11,0.45)]">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#14100A] border-2 border-amber-200/40 flex items-center justify-center">
              {!imgError ? (
                <img
                  src={photoSrc}
                  alt="Sant Sevalal Maharaj Portrait"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-amber-900/60 to-zinc-950 p-4 text-amber-200">
                  <Sparkles className="w-10 h-10 text-amber-400 mb-2" />
                  <span className="text-sm font-bold">संत सेवालाल महाराज</span>
                </div>
              )}
            </div>
          </div>

          {/* Subtle Change Photo corner icon */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setTimerPaused(true);
              fileInputRef.current?.click();
            }}
            title="Change Photo (Saved locally in browser)"
            aria-label="Change Sant Sevalal Maharaj Photo"
            className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-[#16161A]/95 hover:bg-amber-400 text-amber-300 hover:text-zinc-950 border border-amber-400/50 px-2.5 py-1.5 text-[11px] font-semibold shadow-lg transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Change Photo</span>
          </button>

          {hasCustomPhoto && (
            <button
              type="button"
              onClick={handleResetPhoto}
              title="Reset to default portrait"
              aria-label="Reset portrait photo"
              className="absolute bottom-2 left-2 p-1.5 rounded-full bg-[#16161A]/90 hover:bg-white/15 text-zinc-300 border border-white/15 shadow-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* BOTTOM: Directly below photo — Bold glowing golden-saffron "जय सेवालाल" & "JAI SEVALAL" */}
        <div className="space-y-1.5">
          <h1
            style={{ textShadow: '0 0 26px rgba(245, 158, 11, 0.65), 0 2px 12px rgba(234, 88, 12, 0.5)' }}
            className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-orange-400 bg-clip-text text-transparent"
          >
            जय सेवालाल
          </h1>
          <p className="font-display text-base sm:text-lg font-bold tracking-[0.26em] text-amber-300/95">
            JAI SEVALAL
          </p>
        </div>

        {/* Enter CTA + Voice Replay */}
        <div className="flex items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleEnter();
            }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 active:scale-[0.98] text-zinc-950 text-sm font-bold shadow-[0_0_25px_rgba(245,158,11,0.4)] transition-all min-h-[44px]"
          >
            Tap to Enter / प्रवेश करें
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakJaiSevalal(true);
            }}
            title="Speak Jai Sevalal"
            aria-label="Replay Jai Sevalal voice greeting"
            className="w-11 h-11 rounded-xl bg-[#16161A] hover:bg-[#1E1E24] border border-amber-400/35 text-amber-300 flex items-center justify-center transition-colors"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
