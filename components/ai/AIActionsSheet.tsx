// components/ai/AIActionsSheet.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Note, ChecklistItem } from '../../lib/types';
import { useSummarize, useActionItems, useRewriteTone } from '../../hooks/useAI';
import { useUpdateNote } from '../../hooks/useNotes';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';

interface Props {
  visible: boolean;
  note: Note;
  onClose: () => void;
  onSummaryGenerated?: (summary: string) => void;
}

type ToneOption = 'formal' | 'casual' | 'shorter' | 'bullets';

export function AIActionsSheet({ visible, note, onClose, onSummaryGenerated }: Props) {
  const summarize = useSummarize();
  const actionItems = useActionItems();
  const rewriteTone = useRewriteTone();
  const updateNote = useUpdateNote();
  const [activeTone, setActiveTone] = useState<ToneOption | null>(null);

  const handleSummarize = async () => {
    try {
      const { summary } = await summarize.mutateAsync(note.content);
      await updateNote.mutateAsync({ id: note.id, ai_summary: summary });
      onSummaryGenerated?.(summary);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to summarize');
    }
  };

  const handleActionItems = async () => {
    try {
      const { items } = await actionItems.mutateAsync(note.content);
      if (items.length === 0) { Alert.alert('No action items found'); return; }
      Alert.alert(
        `Found ${items.length} action items`,
        items.join('\n'),
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Convert to Checklist',
            onPress: () => {
              const checklist: ChecklistItem[] = items.map((text) => ({ id: uuid(), text, checked: false }));
              updateNote.mutateAsync({ id: note.id, is_checklist: true, checklist }).catch((err) => {
                Alert.alert('Error', err instanceof Error ? err.message : 'Failed to update note');
              });
            },
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to detect action items');
    }
  };

  const handleRewrite = async (tone: ToneOption) => {
    setActiveTone(tone);
    try {
      const { rewritten } = await rewriteTone.mutateAsync({ content: note.content, tone });
      await updateNote.mutateAsync({ id: note.id, content: rewritten });
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to rewrite');
    } finally {
      setActiveTone(null);
    }
  };

  const isLoading = summarize.isPending || actionItems.isPending || rewriteTone.isPending;
  const tones: ToneOption[] = ['formal', 'casual', 'shorter', 'bullets'];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <SafeAreaView className="bg-white dark:bg-gray-900 rounded-t-3xl p-4 gap-3">
          <View className="flex-row justify-between items-center mb-1">
            <Text className="font-semibold text-gray-700 dark:text-gray-300">AI Actions</Text>
            <TouchableOpacity onPress={onClose}><Text className="text-gray-400 text-lg">✕</Text></TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleSummarize}
            disabled={isLoading}
            className="flex-row items-center gap-2 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-xl"
          >
            {summarize.isPending ? <ActivityIndicator size="small" /> : <Text>📋</Text>}
            <Text className="text-blue-700 dark:text-blue-300 font-medium">Summarize</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleActionItems}
            disabled={isLoading}
            className="flex-row items-center gap-2 bg-green-50 dark:bg-green-900/30 p-3 rounded-xl"
          >
            {actionItems.isPending ? <ActivityIndicator size="small" /> : <Text>✅</Text>}
            <Text className="text-green-700 dark:text-green-300 font-medium">Detect Action Items</Text>
          </TouchableOpacity>

          <Text className="text-xs text-gray-500 mt-1">Rewrite tone:</Text>
          <View className="flex-row flex-wrap gap-2">
            {tones.map((tone) => (
              <TouchableOpacity
                key={tone}
                onPress={() => handleRewrite(tone)}
                disabled={isLoading}
                className="bg-purple-100 dark:bg-purple-900/30 px-3 py-2 rounded-lg"
              >
                {activeTone === tone ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <Text className="text-purple-700 dark:text-purple-300 capitalize">{tone}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
