"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, MessageSquare, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  AudioCoordinatorProvider,
  useAudioCoordinator,
} from "./components/AudioCoordinatorProvider";
import ChatComposer from "./components/ChatComposer";
import ChatSessionList from "./components/ChatSessionList";
import ChatThread from "./components/ChatThread";
import type { NexAiFaqItem } from "./data/faq";
import type {
  AssessmentOption,
  ChatMessageItem,
  ChatQuota,
  ChatSessionItem,
  GroundingSource,
} from "./types";

interface ReportsApiItem {
  id: string;
  assessmentId: string;
  readinessScore: number;
  createdAt: string;
  assessment: {
    targetRole: string;
    currentRole: string;
    industry: string;
  };
}

function CareerChatWorkspace() {
  const {
    autoReadReplies,
    setAutoReadReplies,
    speakMessage,
    prefetchFirstChunk,
    stopAllAudio,
  } = useAudioCoordinator();
  const [assessments, setAssessments] = useState<AssessmentOption[]>([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState("");
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [quota, setQuota] = useState<ChatQuota | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const [isInitializing, setIsInitializing] = useState(true);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [newChatDialogOpen, setNewChatDialogOpen] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const lastSubmittedRef = useRef<{
    text: string;
    clientMessageId: string;
  } | null>(null);

  const loadSessionMessages = useCallback(
    async (sessionId: string, cursor?: string | null) => {
      if (cursor) {
        setIsLoadingMore(true);
      } else {
        setIsLoadingMessages(true);
        setErrorMessage(null);
      }

      try {
        const params = new URLSearchParams({ limit: "30" });
        if (cursor) params.set("cursor", cursor);

        const res = await fetch(
          `/api/chat/sessions/${sessionId}?${params.toString()}`
        );
        const json = (await res.json()) as {
          messages?: ChatMessageItem[];
          nextCursor?: string | null;
          error?: string;
        };

        if (!res.ok) {
          throw new Error(json.error || "Failed to load messages.");
        }

        const fetched = json.messages ?? [];
        setNextCursor(json.nextCursor ?? null);
        if (cursor) {
          setMessages((prev) => [...fetched, ...prev]);
        } else {
          setMessages(fetched);
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Unable to load messages.";
        setErrorMessage(msg);
      } finally {
        setIsLoadingMessages(false);
        setIsLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [reportsRes, sessionsRes] = await Promise.all([
          fetch("/api/career-reports"),
          fetch("/api/chat/sessions"),
        ]);

        const reportsJson = reportsRes.ok
          ? ((await reportsRes.json()) as { reports?: ReportsApiItem[] })
          : { reports: [] };
        const sessionsJson = sessionsRes.ok
          ? ((await sessionsRes.json()) as {
              sessions?: ChatSessionItem[];
              quota?: ChatQuota;
            })
          : { sessions: [] };

        if (!active) return;

        // Deduplicate assessments by assessmentId (keeping latest report)
        const seen = new Set<string>();
        const mappedAssessments: AssessmentOption[] = [];
        for (const r of reportsJson.reports ?? []) {
          if (!r.assessmentId || seen.has(r.assessmentId)) continue;
          seen.add(r.assessmentId);
          mappedAssessments.push({
            id: r.assessmentId,
            targetRole: r.assessment?.targetRole || "Career Assessment",
            currentRole: r.assessment?.currentRole || "",
            industry: r.assessment?.industry || "",
            readinessScore: r.readinessScore,
            createdAt: r.createdAt,
          });
        }

        setAssessments(mappedAssessments);
        if (mappedAssessments.length > 0) {
          setSelectedAssessmentId(mappedAssessments[0].id);
        }

        const loadedSessions = sessionsJson.sessions ?? [];
        setSessions(loadedSessions);
        setQuota(sessionsJson.quota ?? null);
        if (loadedSessions.length > 0) {
          setActiveSessionId(loadedSessions[0].id);
          await loadSessionMessages(loadedSessions[0].id);
        }
      } catch {
        // Handled cleanly via empty state
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    init();
    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, [loadSessionMessages]);

  const handleCreateSession = async (assessmentIdOverride?: string) => {
    const targetAssessmentId = assessmentIdOverride || selectedAssessmentId;
    if (!targetAssessmentId) return null;

    setIsCreatingSession(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/chat/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId: targetAssessmentId }),
      });
      const json = (await res.json()) as {
        session?: ChatSessionItem;
        error?: string;
      };
      if (!res.ok || !json.session) {
        throw new Error(json.error || "Unable to create chat session.");
      }

      setSessions((prev) => [json.session!, ...prev]);
      setActiveSessionId(json.session.id);
      setMessages([]);
      setNextCursor(null);
      return json.session;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create chat session."
      );
      return null;
    } finally {
      setIsCreatingSession(false);
    }
  };

  const handleSeedFaq = async (faq: NexAiFaqItem) => {
    const targetAssessmentId = selectedAssessmentId || assessments[0]?.id;
    if (!targetAssessmentId) return;

    setIsCreatingSession(true);
    setErrorMessage(null);
    try {
      const formattedAnswer = [
        faq.a,
        ...faq.items.map((item) => `- ${item}`),
      ].join("\n");

      const res = await fetch("/api/chat/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId: targetAssessmentId,
          title: faq.q,
          initialFaq: {
            question: faq.q,
            answer: formattedAnswer,
          },
        }),
      });
      const json = (await res.json()) as {
        session?: ChatSessionItem;
        error?: string;
      };
      if (!res.ok || !json.session) {
        throw new Error(json.error || "Unable to start FAQ follow-up.");
      }

      setSessions((prev) => [json.session!, ...prev]);
      setActiveSessionId(json.session.id);
      await loadSessionMessages(json.session.id);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to start FAQ follow-up."
      );
    } finally {
      setIsCreatingSession(false);
    }
  };

  const handleSelectSession = async (sessionId: string) => {
    if (sessionId === activeSessionId || isStreaming) return;
    setActiveSessionId(sessionId);
    await loadSessionMessages(sessionId);
  };

  const handleDeleteSession = async (sessionId: string) => {
    const res = await fetch(`/api/chat/sessions/${sessionId}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(json.error || "Failed to delete chat session.");
      return;
    }

    const remaining = sessions.filter((s) => s.id !== sessionId);
    setSessions(remaining);
    toast.success("Chat session deleted.");

    if (activeSessionId === sessionId) {
      const next = remaining[0] ?? null;
      setActiveSessionId(next?.id ?? null);
      if (next) {
        await loadSessionMessages(next.id);
      } else {
        setMessages([]);
        setNextCursor(null);
      }
    }
  };

  const sendMessage = async (
    text: string,
    options?: { retryClientMessageId?: string; viaVoice?: boolean }
  ) => {
    stopAllAudio();
    let targetSessionId = activeSessionId;
    if (!targetSessionId) {
      const created = await handleCreateSession();
      if (!created) return;
      targetSessionId = created.id;
    }

    const isRetry = Boolean(options?.retryClientMessageId);
    const clientMessageId =
      options?.retryClientMessageId || crypto.randomUUID();
    lastSubmittedRef.current = { text, clientMessageId };

    const tempAssistantId = `temp-assistant-${Date.now()}`;
    const nowIso = new Date().toISOString();

    if (!isRetry) {
      setInputValue("");
      setMessages((prev) => [
        ...prev,
        {
          id: `temp-user-${Date.now()}`,
          role: "user",
          content: text,
          status: "complete",
          createdAt: nowIso,
          clientMessageId,
        },
        {
          id: tempAssistantId,
          role: "assistant",
          content: "",
          status: "partial",
          createdAt: nowIso,
        },
      ]);
    } else {
      setMessages((prev) => {
        const trimmed = [...prev];
        const last = trimmed[trimmed.length - 1];
        if (last?.role === "assistant") {
          trimmed[trimmed.length - 1] = {
            ...last,
            id: tempAssistantId,
            content: "",
            status: "partial",
          };
        } else {
          trimmed.push({
            id: tempAssistantId,
            role: "assistant",
            content: "",
            status: "partial",
            createdAt: nowIso,
          });
        }
        return trimmed;
      });
    }

    setErrorMessage(null);
    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(`/api/chat/sessions/${targetSessionId}/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, clientMessageId }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          errJson.error || `Request failed with status ${res.status}`
        );
      }

      if (!res.body) {
        throw new Error("Streaming response body is unavailable.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let currentAssistantId = tempAssistantId;
      let streamedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const rawEvent of events) {
          const lines = rawEvent.split("\n");
          let eventName = "message";
          let dataLine = "";

          for (const line of lines) {
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLine += line.slice(5).trim();
            }
          }

          if (!dataLine) continue;
          const payload = JSON.parse(dataLine) as Record<string, unknown>;

          if (eventName === "meta") {
            const assistantId =
              typeof payload.assistantMessageId === "string"
                ? payload.assistantMessageId
                : currentAssistantId;
            currentAssistantId = assistantId;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempAssistantId ? { ...m, id: assistantId } : m
              )
            );
          } else if (eventName === "delta") {
            const chunkText =
              typeof payload.text === "string" ? payload.text : "";
            if (chunkText) {
              streamedText += chunkText;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === currentAssistantId
                    ? { ...m, content: m.content + chunkText }
                    : m
                )
              );
            }
          } else if (eventName === "done") {
            const rawSources = Array.isArray(payload.sources)
              ? (payload.sources as GroundingSource[]).filter(
                  (s) =>
                    s &&
                    typeof s.url === "string" &&
                    typeof s.title === "string"
                )
              : undefined;

            setMessages((prev) =>
              prev.map((m) =>
                m.id === currentAssistantId
                  ? {
                      ...m,
                      status: "complete",
                      ...(rawSources?.length ? { sources: rawSources } : {}),
                    }
                  : m
              )
            );
            setSessions((prev) =>
              prev.map((s) =>
                s.id === targetSessionId
                  ? { ...s, updatedAt: new Date().toISOString() }
                  : s
              )
            );
            setQuota((prev) =>
              prev
                ? {
                    ...prev,
                    used: prev.used + 1,
                    remaining: Math.max(0, prev.remaining - 1),
                  }
                : prev
            );

            if ((autoReadReplies || options?.viaVoice) && streamedText.trim()) {
              speakMessage(currentAssistantId, streamedText);
            } else if (streamedText.trim()) {
              prefetchFirstChunk(currentAssistantId, streamedText);
            }
          } else if (eventName === "error") {
            const errMsg =
              typeof payload.message === "string"
                ? payload.message
                : "Generation failed.";
            const status =
              payload.status === "partial" ? "partial" : "failed";
            setMessages((prev) =>
              prev.map((m) =>
                m.id === currentAssistantId ? { ...m, status } : m
              )
            );
            setErrorMessage(errMsg);
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempAssistantId || m.status === "partial"
              ? {
                  ...m,
                  status: m.content.trim() ? "partial" : "failed",
                }
              : m
          )
        );
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : "Unable to connect to AI Career Coach.";
        setErrorMessage(msg);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempAssistantId ? { ...m, status: "failed" } : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleRetryLast = () => {
    if (lastSubmittedRef.current) {
      sendMessage(lastSubmittedRef.current.text, {
        retryClientMessageId: lastSubmittedRef.current.clientMessageId,
      });
      return;
    }

    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      sendMessage(lastUser.content, {
        retryClientMessageId: lastUser.clientMessageId || crypto.randomUUID(),
      });
    }
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const activeTargetRole =
    activeSession?.assessment?.targetRole ||
    assessments.find((a) => a.id === selectedAssessmentId)?.targetRole;

  if (isInitializing) {
    return (
      <div className="w-full h-[calc(100vh-3.5rem)] bg-background overflow-hidden flex flex-col lg:flex-row">
        {/* Left Sessions Rail Skeleton */}
        <aside className="w-full lg:w-[272px] shrink-0 lg:h-full border-b lg:border-b-0 lg:border-r border-border/70 bg-gray-50 p-3 space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="space-y-2 pt-1">
            <Skeleton className="h-3 w-14 ml-2" />
            <Skeleton className="h-9 w-full rounded-xl" />
            <Skeleton className="h-9 w-full rounded-xl" />
            <Skeleton className="h-9 w-5/6 rounded-xl" />
            <Skeleton className="h-9 w-full rounded-xl" />
          </div>
        </aside>

        {/* Right Main Chat Column Skeleton */}
        <div className="flex-1 min-w-0 flex flex-col bg-background">
          <div className="px-5 py-3 border-b border-border/60 flex items-center gap-2.5 shrink-0">
            <Skeleton className="h-5 w-44 rounded-md" />
            <Skeleton className="h-5 w-28 rounded-full" />
          </div>

          <div className="flex-1 overflow-hidden">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <Skeleton className="h-10 w-56 rounded-3xl ml-auto" />
              <div className="space-y-2.5 max-w-2xl">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-3/4" />
              </div>
              <Skeleton className="h-10 w-44 rounded-3xl ml-auto" />
              <div className="space-y-2.5 max-w-2xl">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-6 pb-4 pt-2 shrink-0">
            <div className="max-w-3xl mx-auto space-y-2">
              <Skeleton className="h-20 w-full rounded-3xl" />
              <Skeleton className="h-3 w-72 mx-auto" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (assessments.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto p-6 sm:p-10 space-y-8">
        <div className="space-y-2 pb-7 border-b border-border/70">
          <h1 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
            AI Career Chat
          </h1>
          <p className="text-sm text-muted-foreground">
            Ask your AI Career Coach about your skill gaps, roadmap phases, projects, and
            interview preparation.
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 sm:p-14 text-center space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-heading text-lg font-medium text-foreground">
              Complete a Career Assessment First
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your AI Career Coach tailors every answer to your Career Assessment, skill gaps,
              and personalized roadmap. Complete your assessment to start a
              coaching chat.
            </p>
          </div>
          <Link
            href="/dashboard"
            className={cn(buttonVariants(), "gap-2")}
          >
            <ClipboardCheck className="h-4 w-4" />
            Start Career Assessment
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[calc(100vh-3.5rem)] bg-background overflow-hidden flex flex-col lg:flex-row">
      {/* Left ChatGPT-style Sessions Rail */}
      <div className="w-full lg:w-[272px] shrink-0 lg:h-full min-h-0">
        <ChatSessionList
          sessions={sessions}
          assessments={assessments}
          quota={quota}
          selectedAssessmentId={selectedAssessmentId}
          activeSessionId={activeSessionId}
          isCreating={isCreatingSession}
          newChatDialogOpen={newChatDialogOpen}
          onNewChatDialogOpenChange={setNewChatDialogOpen}
          onSelectAssessment={setSelectedAssessmentId}
          onCreateSession={handleCreateSession}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
        />
      </div>

      {/* Right Main Chat Column */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-background">
        {/* Minimal Chat Header */}
        <div className="px-5 py-3 border-b border-border/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-heading text-sm font-medium text-foreground truncate">
              {activeSession?.title || "AI Career Coach"}
            </span>
            {activeTargetRole && (
              <Badge
                variant="outline"
                className="rounded-full text-[11px] font-normal border-primary/25 bg-primary/5 text-primary shrink-0"
              >
                {activeTargetRole}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAutoReadReplies(!autoReadReplies)}
              aria-pressed={autoReadReplies}
              title={
                autoReadReplies
                  ? "Auto-read replies is on"
                  : "Auto-read replies is off"
              }
              className={cn(
                "h-7 rounded-full px-2.5 text-[11px] gap-1.5 cursor-pointer",
                autoReadReplies &&
                  "border-primary/40 bg-primary/10 text-primary"
              )}
            >
              {autoReadReplies ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {autoReadReplies ? "Voice On" : "Voice Off"}
              </span>
            </Button>

            {isStreaming && (
              <Badge
                variant="secondary"
                className="rounded-full text-[11px] bg-primary/10 text-primary shrink-0"
              >
                Responding...
              </Badge>
            )}
          </div>
        </div>

        {isLoadingMessages ? (
          <div className="max-w-3xl w-full mx-auto p-6 space-y-4 flex-1">
            <Skeleton className="h-12 w-2/3 rounded-3xl ml-auto" />
            <Skeleton className="h-24 w-4/5 rounded-2xl" />
            <Skeleton className="h-12 w-1/2 rounded-3xl ml-auto" />
          </div>
        ) : (
          <ChatThread
            messages={messages}
            targetRole={activeTargetRole}
            isStreaming={isStreaming}
            hasMore={Boolean(nextCursor)}
            isLoadingMore={isLoadingMore}
            errorMessage={errorMessage}
            onLoadMore={() => {
              if (activeSessionId && nextCursor) {
                loadSessionMessages(activeSessionId, nextCursor);
              }
            }}
            onSuggestionClick={(text) => sendMessage(text)}
            onSeedFaq={handleSeedFaq}
            onRetryLast={handleRetryLast}
          />
        )}

        <ChatComposer
          value={inputValue}
          isStreaming={isStreaming}
          disabled={isCreatingSession || isLoadingMessages}
          onChange={setInputValue}
          onSubmit={(text, viaVoice) => sendMessage(text, { viaVoice })}
          onStop={handleStop}
        />
      </div>
    </div>
  );
}

export default function CareerChatPage() {
  return (
    <AudioCoordinatorProvider>
      <CareerChatWorkspace />
    </AudioCoordinatorProvider>
  );
}
