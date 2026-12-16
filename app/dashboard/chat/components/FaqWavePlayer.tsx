"use client";

import { useEffect, useRef } from "react";
import { useWavesurfer } from "@wavesurfer/react";
import { Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FaqWavePlayerProps {
  audioUrl: string;
  autoPlay?: boolean;
  onPlayStart?: () => void;
  onStopRegister?: (stopFn: () => void) => void;
}

export default function FaqWavePlayer({
  audioUrl,
  autoPlay = true,
  onPlayStart,
  onStopRegister,
}: FaqWavePlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const autoPlayedRef = useRef(false);

  const { wavesurfer, isReady, isPlaying } = useWavesurfer({
    container: containerRef,
    url: audioUrl,
    height: 28,
    barWidth: 2,
    barGap: 2,
    barRadius: 2,
    waveColor: "#cbd5e1",
    progressColor: "#005bd2",
    cursorColor: "transparent",
    normalize: true,
  });

  useEffect(() => {
    if (!wavesurfer || !onStopRegister) return;
    onStopRegister(() => {
      wavesurfer.stop();
    });
  }, [wavesurfer, onStopRegister]);

  useEffect(() => {
    if (!wavesurfer || !isReady || !autoPlay || autoPlayedRef.current) return;
    autoPlayedRef.current = true;
    onPlayStart?.();
    wavesurfer.play().catch(() => {});
  }, [wavesurfer, isReady, autoPlay, onPlayStart]);

  const handleTogglePlay = () => {
    if (!wavesurfer || !isReady) return;
    if (isPlaying) {
      wavesurfer.pause();
    } else {
      onPlayStart?.();
      wavesurfer.play().catch(() => {});
    }
  };

  const handleStop = () => {
    if (!wavesurfer) return;
    wavesurfer.stop();
  };

  return (
    <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-muted/40 px-2.5 py-2">
      <Button
        type="button"
        size="icon"
        variant="default"
        disabled={!isReady}
        onClick={handleTogglePlay}
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
        className="h-7 w-7 rounded-full shrink-0 cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5 ml-0.5" />
        )}
      </Button>

      <div ref={containerRef} className="flex-1 min-w-0" />

      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={!isReady}
        onClick={handleStop}
        aria-label="Stop audio"
        className="h-7 w-7 rounded-full shrink-0 text-muted-foreground hover:text-foreground cursor-pointer"
      >
        <Square className="h-3 w-3" />
      </Button>
    </div>
  );
}
