import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Volume2 } from 'lucide-react';
import { LUCIA_AUDIO_URL, LUCIA_SCRIPT } from '../data/content';

interface VoiceMessageProps {
  timestamp: string;
  listens: number;
  showTranscript: boolean;
  onFinished: () => void;
}

const WAVE_BARS = Array.from({ length: 48 }, (_, i) => {
  const wave =
    Math.abs(Math.sin(i * 0.42 + 0.3)) * 52 +
    Math.abs(Math.cos(i * 1.15)) * 28 +
    ((i * 19) % 13) * 1.2;
  return Math.max(18, Math.min(96, Math.round(wave)));
});

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function VoiceMessage({
  timestamp,
  listens,
  showTranscript,
  onFinished,
}: VoiceMessageProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rateIdx, setRateIdx] = useState(1);
  const [audioError, setAudioError] = useState(false);
  const [hoverPct, setHoverPct] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const rate = SPEEDS[rateIdx];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
  }, [rate]);

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e: PointerEvent) => {
      const wave = waveRef.current;
      const audio = audioRef.current;
      if (!wave || !audio || !duration) return;
      const rect = wave.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = pct * duration;
      setCurrentTime(pct * duration);
    };
    const handleUp = () => setDragging(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragging, duration]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        audio.playbackRate = rate;
        await audio.play();
        setPlaying(true);
        setAudioError(false);
      } catch {
        setAudioError(true);
      }
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const seekByClientX = (clientX: number) => {
    const wave = waveRef.current;
    const audio = audioRef.current;
    if (!wave || !audio || !duration) return;
    const rect = wave.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    audio.currentTime = pct * duration;
    setCurrentTime(pct * duration);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      audio.currentTime = Math.min(duration, audio.currentTime + 5);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      audio.currentTime = Math.max(0, audio.currentTime - 5);
    } else if (e.key === ' ') {
      e.preventDefault();
      void togglePlay();
    }
  };

  const cycleSpeed = () => {
    setRateIdx((prev) => (prev + 1) % SPEEDS.length);
  };

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div
      className="self-start w-[min(420px,92%)] rounded-2xl rounded-tl-sm bg-white dark:bg-[#1f242c] border border-slate-200/80 dark:border-slate-700/70 shadow-sm px-3.5 py-3"
      lang="es"
    >
      <audio
        ref={audioRef}
        src={LUCIA_AUDIO_URL}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          setAudioError(false);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
          onFinished();
        }}
        onError={() => setAudioError(true)}
      />

      <div className="flex items-center gap-3">
        <button
          onClick={() => void togglePlay()}
          aria-label={playing ? 'Pausar mensaje de voz' : 'Reproducir mensaje de voz'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0f6f7a] hover:bg-[#0b5a63] text-white transition-colors"
        >
          {playing ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current translate-x-[1px]" />
          )}
        </button>

        {/* Interactive Waveform */}
        <div
          ref={waveRef}
          role="slider"
          tabIndex={0}
          aria-label="Posición del mensaje de voz"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          onPointerDown={(e) => {
            setDragging(true);
            seekByClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            setHoverPct(pct);
          }}
          onPointerLeave={() => setHoverPct(null)}
          onKeyDown={handleKeyDown}
          className="relative flex flex-1 items-center gap-[2px] h-9 cursor-pointer touch-none"
        >
          {WAVE_BARS.map((height, idx) => {
            const barPct = idx / WAVE_BARS.length;
            const isPlayed = barPct < progress;
            const isHovered = hoverPct !== null && barPct < hoverPct && !isPlayed;
            return (
              <span
                key={idx}
                className={`flex-1 rounded-full transition-colors duration-75 ${
                  isPlayed
                    ? 'bg-[#0f6f7a] dark:bg-sky-400'
                    : isHovered
                      ? 'bg-[#0f6f7a]/40 dark:bg-sky-400/35'
                      : 'bg-slate-300 dark:bg-slate-600'
                }`}
                style={{ height: `${height}%` }}
              />
            );
          })}
          {hoverPct !== null && duration > 0 && (
            <span
              className="pointer-events-none absolute -top-6 -translate-x-1/2 rounded bg-slate-900 text-white px-1.5 py-0.5 text-[10.5px] font-mono tabular-nums"
              style={{ left: `${hoverPct * 100}%` }}
            >
              {formatTime(hoverPct * duration)}
            </span>
          )}
        </div>

        {/* Sender Avatar with Mic indicator */}
        <div className="relative shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b83260] text-white text-sm font-bold">
            L
          </div>
          <span
            className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white dark:bg-[#1f242c] border border-slate-200 dark:border-slate-700"
            aria-hidden="true"
          >
            <Mic className="h-2.5 w-2.5 text-[#0f6f7a] dark:text-sky-400" />
          </span>
        </div>
      </div>

      {/* Footer Meta Row */}
      <div className="mt-1.5 flex items-center justify-between gap-2 pl-14 text-[12px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>{playing || currentTime > 0 ? formatTime(currentTime) : formatTime(duration)}</span>
          {duration > 0 && (playing || currentTime > 0) && (
            <span className="opacity-60">/ {formatTime(duration)}</span>
          )}
          {listens > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-sans text-[11.5px] flex items-center gap-1">
                <Volume2 className="h-3 w-3" />
                {listens}×
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={cycleSpeed}
            aria-label="Cambiar velocidad de reproducción"
            className="rounded px-1.5 py-0.5 text-[11.5px] font-semibold font-mono tabular-nums text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {rate}×
          </button>
          <span className="tabular-nums">{timestamp}</span>
        </div>
      </div>

      {audioError && (
        <p className="mt-2 rounded-lg bg-red-50 dark:bg-red-950/40 px-2.5 py-1.5 text-[12px] text-red-700 dark:text-red-300">
          No se ha podido cargar el archivo de audio de Lucía. Recarga la página e inténtalo de nuevo.
        </p>
      )}

      {showTranscript && (
        <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/60 p-3 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
          <div className="mb-1.5 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
            Transcripción (visible por el modo profesor)
          </div>
          {LUCIA_SCRIPT}
        </div>
      )}
    </div>
  );
}
