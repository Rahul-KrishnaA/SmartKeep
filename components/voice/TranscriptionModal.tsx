// components/voice/TranscriptionModal.tsx
import { Modal, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Props {
  visible: boolean;
  isListening: boolean;
  transcript: string;
  isCleaning: boolean;
  onConfirm: (text: string) => void;
  onCancel: () => void;
}

export function TranscriptionModal({ visible, isListening, transcript, isCleaning, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 justify-end bg-black/50">
        <SafeAreaView className="bg-white dark:bg-gray-900 rounded-t-3xl p-6">
          <View className="flex-row items-center mb-4 gap-2">
            <Text className="text-lg font-semibold text-gray-900 dark:text-white">
              {isListening ? 'Listening...' : isCleaning ? 'Cleaning up...' : 'Transcription'}
            </Text>
          </View>

          {isCleaning ? (
            <ActivityIndicator size="large" className="my-8" />
          ) : (
            <Text className="text-gray-700 dark:text-gray-300 min-h-20 mb-6">
              {transcript || 'Start speaking...'}
            </Text>
          )}

          <View className="flex-row gap-3">
            <TouchableOpacity onPress={onCancel} className="flex-1 py-3 border border-gray-300 rounded-xl items-center">
              <Text className="text-gray-600">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onConfirm(transcript)}
              disabled={!transcript || isCleaning}
              className={`flex-1 py-3 rounded-xl items-center ${!transcript || isCleaning ? 'bg-gray-200' : 'bg-yellow-400'}`}
            >
              <Text className={`font-semibold ${!transcript || isCleaning ? 'text-gray-400' : 'text-gray-900'}`}>Create Note</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
