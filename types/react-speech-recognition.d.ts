declare module "react-speech-recognition" {
  export interface SpeechRecognitionHookResult {
    transcript: string;
    interimTranscript: string;
    finalTranscript: string;
    listening: boolean;
    resetTranscript: () => void;
    browserSupportsSpeechRecognition: boolean;
    isMicrophoneAvailable: boolean;
  }

  export function useSpeechRecognition(): SpeechRecognitionHookResult;

  const SpeechRecognition: {
    startListening: (options?: {
      continuous?: boolean;
      language?: string;
    }) => Promise<void>;
    stopListening: () => Promise<void>;
    abortListening: () => Promise<void>;
    browserSupportsSpeechRecognition: () => boolean;
  };

  export default SpeechRecognition;
}
