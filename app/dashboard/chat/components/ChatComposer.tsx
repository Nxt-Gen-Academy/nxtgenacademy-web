"use client";

import { Square } from "lucide-react";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/validation/chat";

interface ChatComposerProps {
  value: string;
  isStreaming: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
  onSubmit: (text: string) => void;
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
  return (
    <div className="bg-background px-4 sm:px-6 pb-4 pt-2 shrink-0">
      <div className="max-w-3xl mx-auto space-y-2">
        <PromptInput
          onSubmit={({ text }) => {
            const trimmed = text.trim();
            if (!trimmed || disabled || isStreaming) return;
            onSubmit(trimmed);
          }}
          className="rounded-3xl border border-border/80 bg-background shadow-sm [&_[data-slot=input-group]]:!bg-background [&_[data-slot=input-group]]:border-0 [&_[data-slot=input-group]]:rounded-3xl"
        >
          <PromptInputBody>
            <PromptInputTextarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Ask NexAi anything about your career roadmap..."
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
          </PromptInputFooter>
        </PromptInput>

        <p className="text-[11px] text-muted-foreground text-center">
          NexAi uses your assessment context and can make mistakes. Verify
          important career decisions.
        </p>
      </div>
    </div>
  );
}
