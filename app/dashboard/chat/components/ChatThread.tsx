"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { Loader } from "@/components/ai-elements/loader";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { NexAiFaqItem } from "../data/faq";
import type { ChatMessageItem } from "../types";
import { useAudioCoordinator } from "./AudioCoordinatorProvider";
import NexAiEmptyState from "./NexAiEmptyState";
import VoiceEqualizer from "./VoiceEqualizer";

interface ChatThreadProps {
  messages: ChatMessageItem[];
  targetRole?: string;
  isStreaming: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  errorMessage: string | null;
  onLoadMore: () => void;
  onSuggestionClick: (text: string) => void;
  onSeedFaq?: (faq: NexAiFaqItem) => void;
  onRetryLast: () => void;
}

export default function ChatThread({
  messages,
  targetRole,
  isStreaming,
  hasMore,
  isLoadingMore,
  errorMessage,
  onLoadMore,
  onSuggestionClick,
  onSeedFaq,
  onRetryLast,
}: ChatThreadProps) {
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const {
    loadingMessageId,
    speakingMessageId,
    isSpeaking,
    speakMessage,
    stopTts,
    stopAllAudio,
    registerWaveStop,
  } = useAudioCoordinator();

  const getViewport = useCallback((): HTMLElement | null => {
    return (
      scrollAreaRef.current?.querySelector<HTMLElement>(
        '[data-slot="scroll-area-viewport"]'
      ) ?? null
    );
  }, []);

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = "auto") => {
      const viewport = getViewport();
      if (!viewport) return;
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior,
      });
      isNearBottomRef.current = true;
      setShowScrollButton(false);
    },
    [getViewport]
  );

  useEffect(() => {
    const viewport = getViewport();
    if (!viewport) return;

    const handleScroll = () => {
      const distanceFromBottom =
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
      const nearBottom = distanceFromBottom < 80;
      isNearBottomRef.current = nearBottom;
      setShowScrollButton(!nearBottom && messages.length > 0);
    };

    viewport.addEventListener("scroll", handleScroll, { passive: true });
    return () => viewport.removeEventListener("scroll", handleScroll);
  }, [getViewport, messages.length]);

  const lastContent = messages[messages.length - 1]?.content ?? "";
  useEffect(() => {
    if (!isNearBottomRef.current) return;
    const frame = requestAnimationFrame(() => {
      scrollToBottom("auto");
    });
    return () => cancelAnimationFrame(frame);
  }, [messages.length, lastContent, isStreaming, scrollToBottom]);

  useEffect(() => {
    if (isStreaming) {
      isNearBottomRef.current = true;
      scrollToBottom("smooth");
    }
  }, [isStreaming, scrollToBottom]);

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {}
  };

  const starterPrompts = [
    `What are my biggest skill gaps for ${targetRole || "my target role"}?`,
    "How should I approach Phase 1 of my roadmap this week?",
    "Which portfolio project should I build first and why?",
    "What interview topics should I focus on based on my background?",
  ];

  return (
    <div ref={scrollAreaRef} className="relative flex-1 min-h-0 bg-background">
      <ScrollArea className="h-full w-full">
        <div className="max-w-3xl mx-auto flex flex-col gap-6 px-4 sm:px-6 py-6">
          {hasMore && (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoadingMore}
                onClick={onLoadMore}
                className="rounded-full text-xs h-8 cursor-pointer"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Loading earlier messages...
                  </>
                ) : (
                  "Load earlier messages"
                )}
              </Button>
            </div>
          )}

          {messages.length === 0 ? (
            <NexAiEmptyState
              targetRole={targetRole}
              starterPrompts={starterPrompts}
              onSuggestionClick={onSuggestionClick}
              onSeedFaq={onSeedFaq}
              onBeforeAudioPlay={stopAllAudio}
              onRegisterExternalStop={registerWaveStop}
            />
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              const isLastAssistant = !isUser && idx === messages.length - 1;
              const showPendingLoader =
                isLastAssistant && isStreaming && !msg.content;

              return (
                <Message
                  key={msg.id}
                  from={msg.role}
                  className={cn(isUser ? "max-w-[80%]" : "max-w-full")}
                >
                  <MessageContent
                    className={cn(
                      isUser
                        ? "group-[.is-user]:rounded-3xl group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground group-[.is-user]:px-4 group-[.is-user]:py-2.5"
                        : "group-[.is-assistant]:w-full group-[.is-assistant]:bg-transparent group-[.is-assistant]:px-0 group-[.is-assistant]:py-1 group-[.is-assistant]:text-foreground"
                    )}
                  >
                    {showPendingLoader ? (
                      <div className="flex items-center gap-2.5 text-xs text-muted-foreground py-1">
                        <Loader size={14} className="text-primary" />
                        <span>Thinking...</span>
                      </div>
                    ) : isUser ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <div className="text-sm leading-relaxed prose prose-sm max-w-none dark:prose-invert">
                          <MessageResponse>{msg.content}</MessageResponse>
                        </div>

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {msg.sources.map((src) => (
                              <a
                                key={src.url}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-muted/40 px-2.5 py-1 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors max-w-[240px]"
                              >
                                <ExternalLink className="h-3 w-3 shrink-0 text-primary" />
                                <span className="truncate">{src.title}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {!isUser && !showPendingLoader && !isStreaming && (
                      <div className="pt-1 flex items-center gap-2">
                        <MessageActions>
                          <MessageAction
                            label={
                              loadingMessageId === msg.id
                                ? "Cancel"
                                : speakingMessageId === msg.id && isSpeaking
                                  ? "Stop"
                                  : "Listen"
                            }
                            tooltip={
                              loadingMessageId === msg.id
                                ? "Cancel loading audio"
                                : speakingMessageId === msg.id && isSpeaking
                                  ? "Stop reading"
                                  : "Listen to response"
                            }
                            onClick={() => {
                              if (
                                loadingMessageId === msg.id ||
                                (speakingMessageId === msg.id && isSpeaking)
                              ) {
                                stopTts();
                              } else {
                                speakMessage(msg.id, msg.content);
                              }
                            }}
                            className="h-7 px-2 w-auto gap-1 text-xs text-muted-foreground hover:text-foreground"
                          >
                            {loadingMessageId === msg.id ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                                <span>Loading...</span>
                              </>
                            ) : speakingMessageId === msg.id && isSpeaking ? (
                              <>
                                <Square className="h-3 w-3 fill-current text-primary" />
                                <span>Stop</span>
                                <VoiceEqualizer />
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" />
                                <span>Listen</span>
                              </>
                            )}
                          </MessageAction>

                          <MessageAction
                            label="Copy"
                            tooltip="Copy response"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          >
                            {copiedId === msg.id ? (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </MessageAction>

                          {(msg.status === "partial" ||
                            msg.status === "failed") &&
                            isLastAssistant && (
                              <MessageAction
                                label="Retry"
                                tooltip="Retry response"
                                onClick={onRetryLast}
                                className="h-7 px-2 text-xs text-primary hover:bg-primary/10 w-auto gap-1"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>Retry</span>
                              </MessageAction>
                            )}
                        </MessageActions>

                        {(msg.status === "partial" ||
                          msg.status === "failed") && (
                          <Badge
                            variant="outline"
                            className="rounded-full text-[10px] border-amber-200 bg-amber-50 text-amber-700"
                          >
                            {msg.status === "partial"
                              ? "Response interrupted"
                              : "Failed to generate"}
                          </Badge>
                        )}
                      </div>
                    )}
                  </MessageContent>
                </Message>
              );
            })
          )}

          {errorMessage && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              {!isStreaming && messages.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onRetryLast}
                  className="h-7 text-xs border-destructive/30 text-destructive hover:bg-destructive/10 cursor-pointer shrink-0"
                >
                  Retry
                </Button>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {showScrollButton && (
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Scroll to bottom"
          onClick={() => scrollToBottom("smooth")}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-background/95 shadow-sm border-border/80 hover:bg-muted cursor-pointer z-10"
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
