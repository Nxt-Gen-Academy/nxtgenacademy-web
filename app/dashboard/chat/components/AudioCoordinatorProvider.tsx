"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

interface AudioCoordinatorContextValue {
  loadingMessageId: string | null;
  speakingMessageId: string | null;
  isSpeaking: boolean;
  autoReadReplies: boolean;
  setAutoReadReplies: (value: boolean) => void;
  speakMessage: (messageId: string, content: string) => void;
  prefetchFirstChunk: (messageId: string, content: string) => void;
  stopTts: () => void;
  registerWaveStop: (fn: () => void) => void;
  registerMicStop: (fn: () => void) => void;
  stopAllAudio: () => void;
  stopPlaybackForMic: () => void;
}

const AudioCoordinatorContext =
  createContext<AudioCoordinatorContextValue | null>(null);

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Splits text so Chunk 0 is short (~160 chars) for fast first-audio start,
 * while subsequent chunks are larger (~450 chars) for smooth playback.
 */
function splitIntoSpeechChunks(cleanedText: string): string[] {
  const capped = cleanedText.slice(0, 2500).trim();
  if (!capped) return [];

  const sentences = capped.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [capped];
  const chunks: string[] = [];
  let current = "";

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    const maxLen = chunks.length === 0 ? 320 : 700;

    if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxLen) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

export function AudioCoordinatorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loadingMessageId, setLoadingMessageId] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(
    null
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoReadReplies, setAutoReadReplies] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const waveStopRef = useRef<(() => void) | null>(null);
  const micStopRef = useRef<(() => void) | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const playbackRunIdRef = useRef(0);
  const audioCacheRef = useRef<Map<string, Map<number, string>>>(new Map());
  const inflightChunkRef = useRef<Map<string, Promise<string>>>(new Map());

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const registerWaveStop = useCallback((fn: () => void) => {
    waveStopRef.current = fn;
  }, []);

  const registerMicStop = useCallback((fn: () => void) => {
    micStopRef.current = fn;
  }, []);

  const cancelSpeech = useCallback(() => {
    playbackRunIdRef.current += 1;

    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    inflightChunkRef.current.clear();

    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.onplay = null;
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current = null;
    }

    utteranceRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setLoadingMessageId(null);
    setIsSpeaking(false);
    setSpeakingMessageId(null);
  }, []);

  const stopTts = useCallback(() => {
    cancelSpeech();
  }, [cancelSpeech]);

  const stopPlaybackForMic = useCallback(() => {
    cancelSpeech();
    waveStopRef.current?.();
  }, [cancelSpeech]);

  const stopAllAudio = useCallback(() => {
    cancelSpeech();
    waveStopRef.current?.();
    micStopRef.current?.();
  }, [cancelSpeech]);

  const speakWithBrowserFallback = useCallback(
    (messageId: string, cleanedText: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        toast.error("Text-to-speech is not supported in this browser.");
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanedText);
      utterance.lang = "en-US";
      utterance.rate = 1;
      utterance.pitch = 1;

      const availableVoices =
        voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const preferredVoice =
        availableVoices.find(
          (v) =>
            /^en/i.test(v.lang) &&
            /natural|online|aria|jenny|samantha|neerja/i.test(v.name)
        ) || availableVoices.find((v) => /^en/i.test(v.lang));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setLoadingMessageId(null);
        setIsSpeaking(true);
        setSpeakingMessageId(messageId);
      };

      utterance.onend = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setIsSpeaking(false);
          setSpeakingMessageId(null);
        }
      };

      utterance.onerror = (event) => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setIsSpeaking(false);
          setSpeakingMessageId(null);
        }
        if (event.error !== "interrupted" && event.error !== "canceled") {
          toast.error("Voice playback failed.");
        }
      };

      utteranceRef.current = utterance;
      setLoadingMessageId(null);
      setIsSpeaking(true);
      setSpeakingMessageId(messageId);
      window.speechSynthesis.speak(utterance);
    },
    [voices]
  );

  const fetchChunkUrl = useCallback(
    (
      messageId: string,
      chunkIndex: number,
      chunkText: string,
      signal: AbortSignal
    ): Promise<string> => {
      let msgCache = audioCacheRef.current.get(messageId);
      if (!msgCache) {
        msgCache = new Map();
        audioCacheRef.current.set(messageId, msgCache);
      }

      const cached = msgCache.get(chunkIndex);
      if (cached) return Promise.resolve(cached);

      const key = `${messageId}:${chunkIndex}`;
      const existing = inflightChunkRef.current.get(key);
      if (existing) return existing;

      const promise = fetch("/api/chat/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: chunkText,
          messageId: `${messageId}#${chunkIndex}`,
        }),
        signal,
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
          const blob = await res.blob();
          const objectUrl = URL.createObjectURL(blob);
          msgCache!.set(chunkIndex, objectUrl);
          return objectUrl;
        })
        .finally(() => {
          inflightChunkRef.current.delete(key);
        });

      inflightChunkRef.current.set(key, promise);
      return promise;
    },
    []
  );

  const playChunkSequence = useCallback(
    async (
      messageId: string,
      chunks: string[],
      chunkIndex: number,
      runId: number,
      controller: AbortController
    ) => {
      if (playbackRunIdRef.current !== runId || controller.signal.aborted) {
        return;
      }

      if (chunkIndex >= chunks.length) {
        setLoadingMessageId(null);
        setIsSpeaking(false);
        setSpeakingMessageId(null);
        return;
      }

      const msgCache = audioCacheRef.current.get(messageId);
      const isCached = Boolean(msgCache?.has(chunkIndex));
      if (!isCached) {
        setLoadingMessageId(messageId);
      }

      try {
        const objectUrl = await fetchChunkUrl(
          messageId,
          chunkIndex,
          chunks[chunkIndex],
          controller.signal
        );

        if (playbackRunIdRef.current !== runId || controller.signal.aborted) {
          return;
        }

        // Prefetch next chunk immediately while current chunk plays
        if (chunkIndex + 1 < chunks.length) {
          void fetchChunkUrl(
            messageId,
            chunkIndex + 1,
            chunks[chunkIndex + 1],
            controller.signal
          ).catch(() => {});
        }

        const audio = new Audio(objectUrl);
        audioElRef.current = audio;

        audio.onplay = () => {
          if (audioElRef.current === audio && playbackRunIdRef.current === runId) {
            setLoadingMessageId(null);
            setIsSpeaking(true);
            setSpeakingMessageId(messageId);
          }
        };

        audio.onended = () => {
          if (audioElRef.current === audio && playbackRunIdRef.current === runId) {
            audioElRef.current = null;
            void playChunkSequence(
              messageId,
              chunks,
              chunkIndex + 1,
              runId,
              controller
            );
          }
        };

        audio.onerror = () => {
          if (audioElRef.current === audio && playbackRunIdRef.current === runId) {
            audioElRef.current = null;
            setLoadingMessageId(null);
            setIsSpeaking(false);
            setSpeakingMessageId(null);
            speakWithBrowserFallback(
              messageId,
              chunks.slice(chunkIndex).join(" ")
            );
          }
        };

        await audio.play();
      } catch (err) {
        if (
          (err as Error)?.name === "AbortError" ||
          controller.signal.aborted ||
          playbackRunIdRef.current !== runId
        ) {
          return;
        }
        setLoadingMessageId(null);
        speakWithBrowserFallback(messageId, chunks.slice(chunkIndex).join(" "));
      }
    },
    [fetchChunkUrl, speakWithBrowserFallback]
  );

  const speakMessage = useCallback(
    (messageId: string, content: string) => {
      const cleaned = stripMarkdownForSpeech(content);
      const chunks = splitIntoSpeechChunks(cleaned);
      if (chunks.length === 0) return;

      waveStopRef.current?.();
      micStopRef.current?.();
      cancelSpeech();

      const runId = playbackRunIdRef.current;
      const controller = new AbortController();
      ttsAbortRef.current = controller;

      void playChunkSequence(messageId, chunks, 0, runId, controller);
    },
    [cancelSpeech, playChunkSequence]
  );

  const prefetchFirstChunk = useCallback(
    (messageId: string, content: string) => {
      const cleaned = stripMarkdownForSpeech(content);
      const chunks = splitIntoSpeechChunks(cleaned);
      if (chunks.length === 0) return;

      const controller = new AbortController();
      void fetchChunkUrl(messageId, 0, chunks[0], controller.signal).catch(
        () => {}
      );
    },
    [fetchChunkUrl]
  );

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      cancelSpeech();
      waveStopRef.current?.();
      micStopRef.current?.();
      for (const msgMap of cache.values()) {
        for (const url of msgMap.values()) {
          URL.revokeObjectURL(url);
        }
      }
      cache.clear();
    };
  }, [cancelSpeech]);

  return (
    <AudioCoordinatorContext.Provider
      value={{
        loadingMessageId,
        speakingMessageId,
        isSpeaking,
        autoReadReplies,
        setAutoReadReplies,
        speakMessage,
        prefetchFirstChunk,
        stopTts,
        registerWaveStop,
        registerMicStop,
        stopAllAudio,
        stopPlaybackForMic,
      }}
    >
      {children}
    </AudioCoordinatorContext.Provider>
  );
}

export function useAudioCoordinator() {
  const ctx = useContext(AudioCoordinatorContext);
  if (!ctx) {
    throw new Error(
      "useAudioCoordinator must be used within AudioCoordinatorProvider"
    );
  }
  return ctx;
}
