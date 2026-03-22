// components/voice/VoiceButton.tsx  (replaces stub from Task 8)
import { useState, useEffect } from 'react';
import { TouchableOpacity, Text, Alert } from 'react-native';
import Animated, { useAnimatedStyle, withRepeat, withTiming, useSharedValue, withSequence, cancelAnimation } from 'react-native-reanimated';
import { useVoice } from '../../hooks/useVoice';
import { useCleanTranscription, useDetectReminders } from '../../hooks/useAI';
import { useCreateNote } from '../../hooks/useNotes';
import { TranscriptionModal } from './TranscriptionModal';
import { Note } from '../../lib/types';

interface DetectedReminder { text: string; due_at: string; }

interface Props {
  onNoteCreated?: (note: Note) => void;
  onReminderDetected?: (noteId: string, reminders: DetectedReminder[]) => void;
}

export function VoiceButton({ onNoteCreated, onReminderDetected }: Props) {
  const [modalVisible, setModalVisible] = useState(false);
  const { isListening, transcript, startListening, stopListening } = useVoice();
  const cleanTranscription = useCleanTranscription();
  const detectReminders = useDetectReminders();
  const createNote = useCreateNote();

  const scale = useSharedValue(1);
  useEffect(() => {
    if (isListening) {
      scale.value = withRepeat(withSequence(withTiming(1.2, { duration: 600 }), withTiming(1, { duration: 600 })), -1);
    } else {
      scale.value = withTiming(1);
    }
    return () => { cancelAnimation(scale); };
  }, [isListening, scale]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = async () => {
    try {
      if (isListening) await stopListening();
      else { setModalVisible(true); await startListening(); }
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to start recording');
    }
  };

  const handleConfirm = async (rawText: string) => {
    let content = rawText;
    try {
      const { cleaned } = await cleanTranscription.mutateAsync(rawText);
      content = cleaned;
    } catch (err) {
      console.warn('Transcription cleanup failed, using raw text:', err);
    }

    try {
      const note = await createNote.mutateAsync({ title: '', content });

      if (onReminderDetected) {
        try {
          const { reminders } = await detectReminders.mutateAsync(content);
          if (reminders.length > 0) onReminderDetected(note.id, reminders);
        } catch (err) {
          console.warn('Reminder detection failed:', err);
        }
      }

      setModalVisible(false);
      onNoteCreated?.(note as Note);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create note');
    }
  };

  return (
    <>
      <Animated.View style={[animatedStyle, { position: 'absolute', bottom: 88, right: 6 }]}>
        <TouchableOpacity
          onPress={handlePress}
          className="bg-red-500 w-12 h-12 rounded-xl items-center justify-center shadow-md"
          activeOpacity={0.8}
        >
          <Text className="text-white text-xl">{isListening ? '⏹' : '🎤'}</Text>
        </TouchableOpacity>
      </Animated.View>

      <TranscriptionModal
        visible={modalVisible}
        isListening={isListening}
        transcript={transcript}
        isCleaning={cleanTranscription.isPending}
        onConfirm={handleConfirm}
        onCancel={() => { stopListening().catch(console.warn); setModalVisible(false); }}
      />
    </>
  );
}
