// hooks/useVoice.ts
import { useState, useEffect, useCallback } from 'react';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';

interface VoiceState {
  isListening: boolean;
  transcript: string;
  error: string | null;
}

export function useVoice() {
  const [state, setState] = useState<VoiceState>({ isListening: false, transcript: '', error: null });

  useEffect(() => {
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      const transcript = e.value?.[0] ?? '';
      setState((prev) => ({ ...prev, transcript }));
    };
    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      setState((prev) => ({ ...prev, error: e.error?.message ?? 'Unknown error', isListening: false }));
    };
    Voice.onSpeechEnd = () => setState((prev) => ({ ...prev, isListening: false }));

    return () => { Voice.destroy().then(() => Voice.removeAllListeners()).catch(() => {}); };
  }, []);

  const startListening = useCallback(async () => {
    setState({ isListening: true, transcript: '', error: null });
    try {
      await Voice.start('en-US');
    } catch (err) {
      setState({ isListening: false, transcript: '', error: err instanceof Error ? err.message : 'Failed to start' });
    }
  }, []);

  const stopListening = useCallback(async () => {
    try {
      await Voice.stop();
    } catch (err) {
      console.warn('Voice.stop failed:', err);
    }
    setState((prev) => ({ ...prev, isListening: false }));
  }, []);

  return { ...state, startListening, stopListening };
}
