"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  Bot,
  Check,
  Copy,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { ConversationEmptyState } from "@/components/ai-elements/conversation";
import { Loader } from "@/components/ai-elements/loader";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ChatMessageItem } from "../types";

interface ChatThreadProps {
  messages: ChatMessageItem[];
  targetRole?: string;
  isStreaming: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  errorMessage: string | null;
  onLoadMore: () => void;
  onSuggestionClick: (text: string) => void;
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
  onRetryLast,
}: ChatThreadProps) {
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
            <ConversationEmptyState className="py-12 space-y-5">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Bot className="h-6 w-6" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="font-heading text-lg font-medium text-foreground">
                  How can I help with your {targetRole || "Career"} goal?
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  I have your Career Assessment, readiness score, skill gaps,
                  and roadmap phases in context.
                </p>
              </div>
              <div className="w-full max-w-xl mx-auto pt-2">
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
                      <div className="text-sm leading-relaxed prose prose-sm max-w-none dark:prose-invert">
                        <MessageResponse>{msg.content}</MessageResponse>
                      </div>
                    )}

                    {!isUser && !showPendingLoader && !isStreaming && (
                      <div className="pt-1 flex items-center gap-2">
                        <MessageActions>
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
                  className="h-7 rounded-lg text-xs border-destructive/30 text-destructive hover:bg-destructive/10 cursor-pointer shrink-0"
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
