// components/ai/LabelSuggestions.tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLabelSuggest } from '../../hooks/useAI';
import { useCreateLabel, useAddLabelToNote } from '../../hooks/useLabels';

interface Props {
  noteId: string;
  content: string;
}

export function LabelSuggestions({ noteId, content }: Props) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const labelSuggest = useLabelSuggest();
  const createLabel = useCreateLabel();
  const addLabel = useAddLabelToNote();

  const handleSuggest = async () => {
    const { labels } = await labelSuggest.mutateAsync(content);
    setSuggestions(labels);
  };

  const handleApply = async (name: string) => {
    const label = await createLabel.mutateAsync(name);
    await addLabel.mutateAsync({ noteId, labelId: label.id });
    setSuggestions((prev) => prev.filter((s) => s !== name));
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
