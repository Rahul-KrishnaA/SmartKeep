// components/notes/ChecklistItem.tsx
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import { ChecklistItem as ChecklistItemType } from '../../lib/types';

interface Props {
  item: ChecklistItemType;
  onChange: (updated: ChecklistItemType) => void;
  onDelete: (id: string) => void;
}

export function ChecklistItem({ item, onChange, onDelete }: Props) {
  return (
    <View className="flex-row items-center py-1 gap-2">
      <TouchableOpacity onPress={() => onChange({ ...item, checked: !item.checked })}>
        <Text className="text-lg">{item.checked ? '☑' : '☐'}</Text>
      </TouchableOpacity>
      <TextInput
        value={item.text}
        onChangeText={(text) => onChange({ ...item, text })}
        className="flex-1 text-gray-900 dark:text-white"
        style={{ textDecorationLine: item.checked ? 'line-through' : 'none' }}
        placeholder="List item"
        placeholderTextColor="#9CA3AF"
      />
      <TouchableOpacity onPress={() => onDelete(item.id)}>
        <Text className="text-gray-400">✕</Text>
      </TouchableOpacity>
    </View>
  );
}
