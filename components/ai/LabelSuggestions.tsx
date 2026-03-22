// components/ai/LabelSuggestions.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLabelSuggest } from '../../hooks/useAI';
import { useLabels, useCreateLabel, useAddLabelToNote } from '../../hooks/useLabels';

interface Props {
  noteId: string;
  content: string;
}

export function LabelSuggestions({ noteId, content }: Props) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { data: existingLabels = [] } = useLabels();
  const labelSuggest = useLabelSuggest();
  const createLabel = useCreateLabel();
  const addLabel = useAddLabelToNote();

  const handleSuggest = async () => {
    try {
      const { labels } = await labelSuggest.mutateAsync(content);
      setSuggestions(labels);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to suggest labels');
    }
  };

  const handleApply = async (name: string) => {
    try {
      const existing = existingLabels.find((l) => l.name.toLowerCase() === name.toLowerCase());
      const label = existing ?? await createLabel.mutateAsync(name);
      await addLabel.mutateAsync({ noteId, labelId: label.id });
      setSuggestions((prev) => prev.filter((s) => s !== name));
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to apply label');
    }
  };

  return (
    <View className="mt-2">
      <TouchableOpacity onPress={handleSuggest} disabled={labelSuggest.isPending} className="flex-row items-center gap-1">
        {labelSuggest.isPending ? <ActivityIndicator size="small" /> : <Text>🏷</Text>}
        <Text className="text-blue-500 text-sm">Suggest labels</Text>
      </TouchableOpacity>
      {suggestions.length > 0 && (
        <View className="flex-row flex-wrap gap-2 mt-2">
          {suggestions.map((s) => (
            <TouchableOpacity key={s} onPress={() => handleApply(s)} className="bg-yellow-100 border border-yellow-400 px-2 py-1 rounded-full">
              <Text className="text-xs text-yellow-800">+ {s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}
