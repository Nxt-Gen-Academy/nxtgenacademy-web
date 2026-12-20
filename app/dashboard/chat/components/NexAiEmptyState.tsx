"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Volume2 } from "lucide-react";
import { ConversationEmptyState } from "@/components/ai-elements/conversation";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NEXAI_FAQS, type NexAiFaqItem } from "../data/faq";
import FaqWavePlayer from "./FaqWavePlayer";

interface NexAiEmptyStateProps {
  targetRole?: string;
  starterPrompts: string[];
  onSuggestionClick: (text: string) => void;
  onSeedFaq?: (faq: NexAiFaqItem) => void;
  onBeforeAudioPlay?: () => void;
  onRegisterExternalStop?: (stopFn: () => void) => void;
}

export default function NexAiEmptyState({
  targetRole,
  starterPrompts,
  onSuggestionClick,
  onSeedFaq,
  onBeforeAudioPlay,
  onRegisterExternalStop,
}: NexAiEmptyStateProps) {
  const [selectedFaq, setSelectedFaq] = useState<NexAiFaqItem | null>(null);
  const stopWaveRef = useRef<(() => void) | null>(null);

  const handleRegisterWaveStop = useCallback(
    (stopFn: () => void) => {
      stopWaveRef.current = stopFn;
      onRegisterExternalStop?.(stopFn);
    },
    [onRegisterExternalStop]
  );

  const handleSelectFaq = (faq: NexAiFaqItem) => {
    if (selectedFaq?.q === faq.q) {
      stopWaveRef.current?.();
      setSelectedFaq(null);
      return;
    }
    onBeforeAudioPlay?.();
    setSelectedFaq(faq);
  };

  const handleAskFollowUp = (faq: NexAiFaqItem) => {
    stopWaveRef.current?.();
    if (onSeedFaq) {
      onSeedFaq(faq);
    } else {
      onSuggestionClick(`Tell me more about: ${faq.q}`);
    }
  };

  return (
    <ConversationEmptyState className="py-8 space-y-6">
      {/* Compact Mascot Header */}
      <div className="flex flex-col items-center space-y-2.5">
        <div className="h-14 w-14 rounded-2xl border border-border/80 bg-card shadow-2xs flex items-center justify-center overflow-hidden p-1.5">
          <Image
            src="/nexai/bot.webp"
            alt="Nexora AI Career Coach"
            width={48}
            height={48}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h3 className="font-heading text-lg font-medium text-foreground">
            How can I help with your {targetRole || "Career"} goal?
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Listen to quick academy FAQs or ask anything about your Career
            Assessment, skill gaps, and roadmap.
          </p>
        </div>
      </div>

      {/* Selected FAQ Audio Preview Card */}
      {selectedFaq && (
        <div className="w-full max-w-xl mx-auto rounded-2xl border border-primary/25 bg-card p-4 text-left space-y-3 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-primary">
                {selectedFaq.q}
              </p>
              <p className="text-xs text-foreground leading-relaxed">
                {selectedFaq.a}
              </p>
            </div>
          </div>

          {selectedFaq.items.length > 0 && (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {selectedFaq.items.map((item) => (
                <li key={item} className="leading-relaxed">
                  • {item}
                </li>
              ))}
            </ul>
          )}

          <FaqWavePlayer
            key={selectedFaq.audio}
            audioUrl={selectedFaq.audio}
            autoPlay
            onPlayStart={onBeforeAudioPlay}
            onStopRegister={handleRegisterWaveStop}
          />

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                stopWaveRef.current?.();
                setSelectedFaq(null);
              }}
              className="h-8 text-xs cursor-pointer"
            >
              Close
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handleAskFollowUp(selectedFaq)}
              className="h-8 text-xs gap-1.5 cursor-pointer"
            >
              Ask follow-up
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Preset FAQ Starter Cards */}
      <div className="w-full max-w-xl mx-auto space-y-2 text-left">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground px-1">
          Quick Voice FAQs
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {NEXAI_FAQS.map((faq) => {
            const isSelected = selectedFaq?.q === faq.q;
            return (
              <button
                key={faq.q}
                type="button"
                onClick={() => handleSelectFaq(faq)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer",
                  isSelected
                    ? "border-primary bg-primary/5 text-foreground font-medium"
                    : "border-border/80 bg-card text-foreground hover:border-primary/40 hover:bg-muted/40"
                )}
              >
                <span className="truncate">{faq.q}</span>
                <Volume2
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    isSelected ? "text-primary" : "text-muted-foreground"
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Personalized Career Assessment Prompts */}
      <div className="w-full max-w-xl mx-auto space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Ask About Your Roadmap
        </p>
        <Suggestions className="justify-center">
          {starterPrompts.map((prompt) => (
            <Suggestion
              key={prompt}
              suggestion={prompt}
              onClick={onSuggestionClick}
              className="text-xs border-border/80 bg-card hover:border-primary/40"
            />
          ))}
        </Suggestions>
      </div>
    </ConversationEmptyState>
  );
}
