"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import {
  snappySpring,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

interface AudioPlayerProps {
  notes: string;
  audioPath?: string | null;
  lessonTitle: string;
}

const SPEEDS = [0.75, 1.0, 1.25, 1.5, 2.0];

export function AudioPlayer({
  notes,
  audioPath,
  lessonTitle,
}: AudioPlayerProps) {
  const [mode, setMode] = useState<"read" | "listen">("read");
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [speechSynthesisAvailable, setSpeechSynthesisAvailable] =
    useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSpeechSynthesisAvailable(true);
    }
  }, []);

  useEffect(() => {
    if (!audioPath) {
      setAudioUrl(null);
      return;
    }
    const { data } = supabaseBrowser.storage
      .from("lesson-audio")
      .getPublicUrl(audioPath);
    if (data?.publicUrl) {
      setAudioUrl(data.publicUrl);
    }
  }, [audioPath]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handleTogglePlay() {
    if (audioUrl) {
      if (!audioRef.current) return;
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.playbackRate = speed;
        audioRef.current.play();
        setIsPlaying(true);
      }
    } else if (speechSynthesisAvailable) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
      } else {
        window.speechSynthesis.cancel();
        const cleanText = notes.replace(/[#*_`~>-]/g, " ").trim();
        const utt = new SpeechSynthesisUtterance(cleanText);
        utt.rate = speed;
        utt.onend = () => setIsPlaying(false);
        utt.onerror = () => setIsPlaying(false);
        utteranceRef.current = utt;
        window.speechSynthesis.speak(utt);
        setIsPlaying(true);
      }
    }
  }

  function handleSpeedChange(newSpeed: number) {
    setSpeed(newSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = newSpeed;
    }
    if (speechSynthesisAvailable && isPlaying) {
      window.speechSynthesis.cancel();
      const cleanText = notes.replace(/[#*_`~>-]/g, " ").trim();
      const utt = new SpeechSynthesisUtterance(cleanText);
      utt.rate = newSpeed;
      utt.onend = () => setIsPlaying(false);
      utt.onerror = () => setIsPlaying(false);
      utteranceRef.current = utt;
      window.speechSynthesis.speak(utt);
    }
  }

  function handleSeek(seconds: number) {
    if (audioRef.current) {
      const nextTime = Math.max(
        0,
        Math.min(duration, audioRef.current.currentTime + seconds)
      );
      audioRef.current.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  }

  function handleSliderChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  }

  function formatTime(secs: number) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  return (
    <SpotlightCard interactive={false} className="mt-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline-border pb-4">
        <div className="flex rounded-xl border hairline-border bg-paper p-1">
          <button
            type="button"
            onClick={() => setMode("read")}
            className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === "read" ? "text-ink" : "text-ink-soft hover:text-ink"
            }`}
          >
            {mode === "read" && (
              <motion.span
                layoutId="classroom-audio-tab"
                transition={snappySpring}
                className="absolute inset-0 rounded-lg border border-accent/30 bg-accent-tint/90"
              />
            )}
            <BookOpen className="relative z-10 h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
            <span className="relative z-10">Read Notes</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("listen")}
            className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === "listen" ? "text-ink" : "text-ink-soft hover:text-ink"
            }`}
          >
            {mode === "listen" && (
              <motion.span
                layoutId="classroom-audio-tab"
                transition={snappySpring}
                className="absolute inset-0 rounded-lg border border-accent/30 bg-accent-tint/90"
              />
            )}
            <Headphones className="relative z-10 h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
            <span className="relative z-10">Listen (Audio)</span>
          </button>
        </div>

        {mode === "listen" && (
          <span className="rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-[10px] text-accent">
            {audioUrl ? "Studio Audio" : "Browser Voice"}
          </span>
        )}
      </div>

      {mode === "read" && (
        <div className="mt-5">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
            {notes || "No written notes for this lesson yet."}
          </p>
        </div>
      )}

      {mode === "listen" && (
        <div className="mt-5 flex flex-col gap-4">
          {audioUrl && (
            <audio
              ref={audioRef}
              src={audioUrl}
              onTimeUpdate={() => {
                if (audioRef.current) {
                  setCurrentTime(audioRef.current.currentTime);
                }
              }}
              onLoadedMetadata={() => {
                if (audioRef.current) {
                  setDuration(audioRef.current.duration);
                }
              }}
              onEnded={() => setIsPlaying(false)}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="micro-label text-[10px] text-ink-muted">
                Audio narration
              </p>
              <h4 className="mt-0.5 font-display text-base font-semibold text-ink">
                {lessonTitle}
              </h4>
            </div>
            <div className="flex items-center gap-1 rounded-xl border hairline-border bg-paper p-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSpeedChange(s)}
                  className={`rounded-lg px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                    speed === s
                      ? "bg-accent text-accent-contrast font-bold"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {audioUrl && duration > 0 && (
            <div className="flex flex-col gap-1.5">
              <input
                type="range"
                min={0}
                max={duration}
                step={0.1}
                value={currentTime}
                onChange={handleSliderChange}
                className="h-1.5 w-full cursor-pointer rounded-lg bg-border accent-accent"
              />
              <div className="flex justify-between font-mono text-[11px] text-ink-muted">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-4 pt-2">
            {audioUrl && (
              <TactileButton
                type="button"
                variant="secondary"
                onClick={() => handleSeek(-10)}
                className="rounded-full px-3 py-2 text-xs"
                title="Rewind 10 seconds"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>10s</span>
              </TactileButton>
            )}

            <TactileButton
              type="button"
              onClick={handleTogglePlay}
              className="h-12 w-12 rounded-full p-0"
              aria-label={isPlaying ? "Pause audio" : "Play audio"}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Play className="h-5 w-5 ml-0.5" strokeWidth={1.5} />
              )}
            </TactileButton>

            {audioUrl && (
              <TactileButton
                type="button"
                variant="secondary"
                onClick={() => handleSeek(10)}
                className="rounded-full px-3 py-2 text-xs"
                title="Forward 10 seconds"
              >
                <span>10s</span>
                <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileButton>
            )}
          </div>

          {!audioUrl && !speechSynthesisAvailable && (
            <p className="text-center text-xs text-ink-muted">
              Audio playback is not supported by your current browser.
            </p>
          )}
        </div>
      )}
    </SpotlightCard>
  );
}
