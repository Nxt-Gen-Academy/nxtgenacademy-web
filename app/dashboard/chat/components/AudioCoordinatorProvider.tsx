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
  speakingMessageId: string | null;
  isSpeaking: boolean;
  autoReadReplies: boolean;
  setAutoReadReplies: (value: boolean) => void;
  speakMessage: (messageId: string, content: string) => void;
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

export function AudioCoordinatorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(
    null
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoReadReplies, setAutoReadReplies] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const waveStopRef = useRef<(() => void) | null>(null);
  const micStopRef = useRef<(() => void) | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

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
    utteranceRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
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

  const speakMessage = useCallback(
    (messageId: string, content: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        toast.error("Text-to-speech is not supported in this browser.");
        return;
      }

      const cleaned = stripMarkdownForSpeech(content);
      if (!cleaned) return;

      waveStopRef.current?.();
      micStopRef.current?.();
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleaned);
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
          toast.error(
            "Browser voice playback failed. Check that system TTS voices are enabled."
          );
        }
      };

      utteranceRef.current = utterance;
      setIsSpeaking(true);
      setSpeakingMessageId(messageId);
      window.speechSynthesis.speak(utterance);
    },
    [voices]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      waveStopRef.current?.();
      micStopRef.current?.();
    };
  }, []);

  return (
    <AudioCoordinatorContext.Provider
      value={{
        speakingMessageId,
        isSpeaking,
        autoReadReplies,
        setAutoReadReplies,
        speakMessage,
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
