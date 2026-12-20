"use client";

import { useEffect, useRef, useState } from "react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { Mic, MicOff, Square } from "lucide-react";
import { toast } from "sonner";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/validation/chat";
import { useAudioCoordinator } from "./AudioCoordinatorProvider";

interface ChatComposerProps {
  value: string;
  isStreaming: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
  onSubmit: (text: string, viaVoice?: boolean) => void;
  onStop: () => void;
}

export default function ChatComposer({
  value,
  isStreaming,
  disabled,
  onChange,
  onSubmit,
  onStop,
}: ChatComposerProps) {
  const [mounted, setMounted] = useState(false);
  const baseTextRef = useRef("");
  const usedVoiceRef = useRef(false);
  const { stopPlaybackForMic, registerMicStop } = useAudioCoordinator();

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  useEffect(() => {
    setMounted(true);
    registerMicStop(() => {
      SpeechRecognition.stopListening().catch(() => {});
    });
  }, [registerMicStop]);

  useEffect(() => {
    if (!listening) return;
    const prefix = baseTextRef.current;
    const separator = prefix && transcript ? " " : "";
    const combined = `${prefix}${separator}${transcript}`.slice(
      0,
      MAX_CHAT_MESSAGE_LENGTH
    );
    onChange(combined);
  }, [transcript, listening, onChange]);

  const canUseMic = mounted && browserSupportsSpeechRecognition;

  const handleToggleMic = async () => {
    if (!canUseMic) {
      toast.info(
        "Voice input is not supported in this browser. Please use Chrome, Edge, or Safari."
      );
      return;
    }
    if (disabled || isStreaming) return;
    if (listening) {
      await SpeechRecognition.stopListening();
      return;
    }

    stopPlaybackForMic();
    baseTextRef.current = value.trimEnd();
    usedVoiceRef.current = true;
    resetTranscript();
    await SpeechRecognition.startListening({
      continuous: true,
      language: "en-US",
    });
  };

  return (
    <div className="bg-background px-4 sm:px-6 pb-4 pt-2 shrink-0">
      <div className="max-w-3xl mx-auto space-y-2">
        <PromptInput
          onSubmit={({ text }) => {
            const trimmed = text.trim();
            if (!trimmed || disabled || isStreaming) return;
            if (listening) {
              SpeechRecognition.stopListening().catch(() => {});
            }
            const viaVoice = usedVoiceRef.current;
            usedVoiceRef.current = false;
            onSubmit(trimmed, viaVoice);
          }}
          className="rounded-3xl border border-border/80 bg-background shadow-sm [&_[data-slot=input-group]]:!bg-background [&_[data-slot=input-group]]:border-0 [&_[data-slot=input-group]]:rounded-3xl"
        >
          <PromptInputBody>
            <PromptInputTextarea
              value={value}
              onChange={(e) => {
                if (!e.target.value.trim()) {
                  usedVoiceRef.current = false;
                }
                onChange(e.target.value);
              }}
              placeholder={
                listening
                  ? "Listening... speak your question"
                  : "Ask Nexora AI anything about your career roadmap..."
              }
              maxLength={MAX_CHAT_MESSAGE_LENGTH}
              disabled={disabled}
              className="min-h-11 max-h-36 px-4 pt-3 text-sm !bg-background"
            />
          </PromptInputBody>

          <PromptInputFooter className="px-4 pb-2.5 pt-0.5">
            <PromptInputTools>
              <span className="text-[11px] text-muted-foreground">
                {value.length}/{MAX_CHAT_MESSAGE_LENGTH}
              </span>
            </PromptInputTools>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="icon"
                variant="outline"
                disabled={disabled || isStreaming}
                aria-disabled={!canUseMic}
                onClick={handleToggleMic}
                aria-label={listening ? "Stop voice input" : "Start voice input"}
                title={
                  !canUseMic
                    ? "Voice input is not supported in this browser (use Chrome, Edge, or Safari)"
                    : listening
                      ? "Stop dictation"
                      : "Voice input"
                }
                className={cn(
                  "h-8 w-8 rounded-full border-border/80 cursor-pointer transition-colors",
                  !canUseMic && "opacity-50",
                  listening &&
                    "border-primary bg-primary/10 text-primary animate-pulse"
                )}
              >
                {listening ? (
                  <MicOff className="h-3.5 w-3.5" />
                ) : (
                  <Mic className="h-3.5 w-3.5" />
                )}
              </Button>

              {isStreaming ? (
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Stop generating"
                  onClick={onStop}
                  className="h-8 w-8 rounded-full border-border/80 cursor-pointer"
                >
                  <Square className="h-3 w-3 fill-current" />
                </Button>
              ) : (
                <PromptInputSubmit
                  status="ready"
                  disabled={disabled || !value.trim()}
                  className="h-8 w-8 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                />
              )}
            </div>
          </PromptInputFooter>
        </PromptInput>

        <p className="text-[11px] text-muted-foreground text-center">
          Responses are generated via Google Gemini using your assessment
          context; avoid sharing sensitive personal info.
        </p>
      </div>
    </div>
  );
}
